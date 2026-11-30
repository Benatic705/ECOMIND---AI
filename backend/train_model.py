from pathlib import Path
from datetime import datetime, timedelta
import pickle

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="EcoMind AI - Smart Energy Optimization",
    description="AI-powered energy prediction and optimization API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "energy_model.pkl"

model = None
model_error = None
latest_sensor_reading = None


# --------------------------------------------------
# LOAD MODEL
# --------------------------------------------------

def find_predict_model(obj, depth=0):
    """
    Find a machine-learning model with a predict() method.
    Supports a model saved directly or inside a dictionary.
    """
    if depth > 5:
        return None

    if hasattr(obj, "predict") and callable(obj.predict):
        return obj

    if isinstance(obj, dict):
        # Check common model names first.
        preferred_keys = [
            "model",
            "best_model",
            "random_forest",
            "random_forest_model",
            "regressor",
            "estimator",
            "pipeline",
            "rf_model",
        ]

        for key in preferred_keys:
            if key in obj:
                found = find_predict_model(obj[key], depth + 1)
                if found is not None:
                    return found

        # Search other dictionary values.
        for value in obj.values():
            found = find_predict_model(value, depth + 1)
            if found is not None:
                return found

    elif isinstance(obj, (list, tuple)):
        for value in obj:
            found = find_predict_model(value, depth + 1)
            if found is not None:
                return found

    return None


def load_energy_model():
    global model, model_error

    if not MODEL_PATH.exists():
        model = None
        model_error = f"Model file not found: {MODEL_PATH}"
        print(model_error)
        return

    try:
        with open(MODEL_PATH, "rb") as file:
            saved_object = pickle.load(file)

        model = find_predict_model(saved_object)

        if model is None:
            model_error = (
                "The pickle file was loaded, but no object with "
                "a predict() method was found. Check train_model.py."
            )
            print(model_error)
        else:
            model_error = None
            print("EcoMind AI machine-learning model loaded successfully.")
            print("Model type:", type(model).__name__)

    except Exception as error:
        model = None
        model_error = str(error)
        print("Model loading failed:", model_error)


load_energy_model()


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class ManualEnergyInput(BaseModel):
    daily_usage_kwh: float = Field(gt=0, le=100000)
    electricity_rate: float = Field(default=8.0, gt=0, le=1000)


class AnomalyInput(BaseModel):
    current_usage_kwh: float = Field(ge=0)
    normal_usage_kwh: float = Field(gt=0)


class SensorReading(BaseModel):
    temperature: float | None = None
    humidity: float | None = None
    power_kwh: float = Field(ge=0)
    device_name: str = "ESP32"


# --------------------------------------------------
# BASIC ROUTES
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "EcoMind AI backend is working!",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {
        "status": "online",
        "model_loaded": model is not None,
        "model_type": type(model).__name__ if model is not None else None,
        "model_error": model_error,
    }


# --------------------------------------------------
# ENERGY DASHBOARD
# --------------------------------------------------

@app.get("/api/energy")
def get_energy():
    return {
        "daily_usage_kwh": 245,
        "monthly_bill_rupees": 44100,
        "status": "Demo data",
        "message": "Sample dashboard data; not live meter readings.",
    }


# --------------------------------------------------
# MANUAL ENERGY INPUT
# --------------------------------------------------

@app.post("/api/manual-energy")
def manual_energy(data: ManualEnergyInput):
    monthly_usage = data.daily_usage_kwh * 30
    monthly_bill = monthly_usage * data.electricity_rate

    return {
        "daily_usage_kwh": round(data.daily_usage_kwh, 2),
        "monthly_usage_kwh": round(monthly_usage, 2),
        "electricity_rate": data.electricity_rate,
        "estimated_monthly_bill_rupees": round(monthly_bill, 2),
        "estimated_yearly_bill_rupees": round(monthly_bill * 12, 2),
        "status": "Calculated from manual input",
    }


# --------------------------------------------------
# ADVANCED AI ENERGY PREDICTION
# --------------------------------------------------

@app.get("/api/predict")
def predict_energy(forecast_hours: int = 24):
    if forecast_hours < 1 or forecast_hours > 168:
        raise HTTPException(
            status_code=400,
            detail="forecast_hours must be between 1 and 168.",
        )

    if model is None:
        raise HTTPException(
            status_code=500,
            detail=f"AI model is unavailable. {model_error}",
        )

    predictions = []
    now = datetime.now().replace(minute=0, second=0, microsecond=0)

    # Initial history is estimated because no live meter history
    # is connected to this prediction endpoint.
    recent_usage = [0.5] * 24

    try:
        for i in range(forecast_hours):
            prediction_time = now + timedelta(hours=i + 1)

            features = pd.DataFrame(
                [[
                    prediction_time.hour,
                    prediction_time.weekday(),
                    prediction_time.month,
                    recent_usage[-1],
                    recent_usage[-24],
                    float(np.mean(recent_usage[-24:])),
                ]],
                columns=[
                    "hour",
                    "day_of_week",
                    "month",
                    "lag_1",
                    "lag_24",
                    "rolling_24",
                ],
            )

            # This is the corrected prediction call.
            predicted_usage = float(model.predict(features)[0])
            predicted_usage = max(0.0, predicted_usage)

            recent_usage.append(predicted_usage)

            predictions.append({
                "time": prediction_time.isoformat(),
                "hour": prediction_time.strftime("%Y-%m-%d %H:%M"),
                "predicted_usage_kwh": round(predicted_usage, 4),
            })

        total_usage = sum(
            item["predicted_usage_kwh"] for item in predictions
        )

        return {
            "forecast_hours": forecast_hours,
            "model": type(model).__name__,
            "predictions": predictions,
            "total_predicted_usage_kwh": round(total_usage, 3),
            "average_hourly_usage_kwh": round(
                total_usage / forecast_hours, 3
            ),
            "initial_history": (
                "Estimated starting values; no live meter data used."
            ),
            "model_metrics": {
                "mae_kwh": 0.3363,
                "rmse_kwh": 0.4869,
            },
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=(
                "Prediction failed. The model may require different "
                f"features or input format. Details: {str(error)}"
            ),
        )


# --------------------------------------------------
# ANOMALY DETECTION
# --------------------------------------------------

@app.post("/api/anomaly")
def detect_anomaly(data: AnomalyInput):
    threshold = data.normal_usage_kwh * 1.5

    is_anomaly = data.current_usage_kwh > threshold

    return {
        "current_usage_kwh": data.current_usage_kwh,
        "normal_usage_kwh": data.normal_usage_kwh,
        "threshold_kwh": round(threshold, 2),
        "is_anomaly": is_anomaly,
        "status": "High energy usage detected" if is_anomaly
                  else "Usage within expected range",
        "method": "Rule-based threshold; not a trained anomaly model.",
    }


# --------------------------------------------------
# ESP32 SENSOR DATA
# --------------------------------------------------

@app.post("/api/sensor")
def receive_sensor_data(data: SensorReading):
    global latest_sensor_reading

    latest_sensor_reading = {
        "temperature": data.temperature,
        "humidity": data.humidity,
        "power_kwh": data.power_kwh,
        "device_name": data.device_name,
        "received_at": datetime.now().isoformat(),
    }

    return {
        "message": "Sensor reading received successfully.",
        "reading": latest_sensor_reading,
    }


@app.get("/api/sensor")
def get_sensor_data():
    if latest_sensor_reading is None:
        return {
            "status": "No sensor data received yet.",
            "message": "Send a reading using POST /api/sensor.",
        }

    return latest_sensor_reading


# --------------------------------------------------
# ENERGY-SAVING RECOMMENDATIONS
# --------------------------------------------------

@app.get("/api/recommendations")
def get_recommendations():
    return {
        "recommendations": [
            {
                "title": "Reduce standby power",
                "description": (
                    "Switch off unused devices instead of leaving "
                    "them in standby mode."
                ),
            },
            {
                "title": "Use efficient lighting",
                "description": (
                    "Replace traditional bulbs with energy-efficient "
                    "LED lighting."
                ),
            },
            {
                "title": "Monitor peak usage",
                "description": (
                    "Identify high-consumption hours and shift "
                    "flexible activities to lower-use periods."
                ),
            },
        ]
    }