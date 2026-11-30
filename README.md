# 🌱 EcoMind AI – Smart Energy Optimization

**AI-Powered Energy Prediction, Monitoring & Sustainability Platform**

EcoMind AI is a machine-learning-powered web application designed to monitor electricity consumption, predict future energy usage, detect unusual consumption patterns, and provide intelligent energy-saving recommendations.

The platform combines Machine Learning, React, and FastAPI to help users understand and optimize their energy consumption.

## 🚀 Features

- **Energy Dashboard** – Monitor electricity consumption and estimated bills.
- **Energy Analytics** – Analyze energy usage patterns.
- **AI Predictions** – Predict future electricity consumption using Machine Learning.
- **Anomaly Detection** – Identify unusual energy consumption patterns.
- **Smart Recommendations** – Provide suggestions for reducing energy usage.
- **REST API** – Connect the frontend with the ML-powered backend.

## 🛠️ Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| ML Algorithm | Random Forest Regressor |
| Data Processing | Pandas, NumPy |
| API Testing | Postman |
| Version Control | Git, GitHub |

## 🧠 Machine Learning Model

EcoMind AI uses a Random Forest Regression model to predict household electricity consumption.

**Dataset:** Individual Household Electric Power Consumption Dataset (UCI).

### Model Performance

| Metric | Result |
|---|---:|
| MAE | 0.3363 kWh |
| RMSE | 0.4869 kWh |
| Algorithm | Random Forest Regressor |

## 📂 Project Structure

```text
EcoMind-AI/
│
├── backend/
│   ├── main.py
│   ├── train_model.py
│   └── energy_model.pkl
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Benatic705/ECOMIND---AI.git
cd ECOMIND---AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install fastapi "uvicorn[standard]" pandas numpy scikit-learn python-multipart
```

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 📊 Machine Learning Training

The project includes a training script:

```bash
cd backend
python train_model.py
```

The trained model is saved as:

```text
energy_model.pkl
```

**Dataset Note:** The original household electricity dataset is excluded from this GitHub repository because of its large file size. Download the UCI dataset and place the required training data inside `backend/data/` before training.

## 🔮 Future Enhancements

- ESP32-based IoT energy monitoring.
- Real-time electricity consumption tracking.
- Smart sensor integration.
- Advanced AI-based energy optimization.
- Mobile-friendly dashboard.
- Carbon footprint estimation.

## 🎯 Project Objective

The main objective of EcoMind AI is to combine Artificial Intelligence and sustainable technology to improve energy awareness, reduce unnecessary electricity consumption, and support smarter energy management.

## 👨‍💻 Developer

**Benatic Rithan**

B.E. Computer Science and Engineering

GitHub: https://github.com/Benatic705

---

⭐ If you find this project interesting, consider giving the repository a star!

**EcoMind AI – Building a Greener Future with AI.** 🌍
