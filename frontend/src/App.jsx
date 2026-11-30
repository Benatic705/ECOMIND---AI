
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [energy, setEnergy] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const [dailyUsage, setDailyUsage] = useState("15");
  const [pricePerKwh, setPricePerKwh] = useState("8");
  const [manualResult, setManualResult] = useState(null);
  const [manualError, setManualError] = useState("");
  const [manualLoading, setManualLoading] = useState(false);

  const [usage, setUsage] = useState("45");
  const [typical, setTypical] = useState("20");
  const [anomalyResult, setAnomalyResult] = useState(null);
  const [anomalyError, setAnomalyError] = useState("");
  const [anomalyLoading, setAnomalyLoading] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setApiError("");

        const response = await fetch(`${API_URL}/api/energy`);
        if (!response.ok) throw new Error("Could not load energy data.");

        const data = await response.json();
        setEnergy(data);
      } catch (error) {
        setApiError(error.message || "Backend connection failed.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  async function loadForecast() {
    try {
      setApiError("");
      const response = await fetch(`${API_URL}/api/predict`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Prediction failed.");
      }

      const data = await response.json();
      setForecast(data.predictions || []);
      setActivePage("AI Predictions");
    } catch (error) {
      setApiError(error.message || "Could not load predictions.");
    }
  }

  async function calculateEnergy(event) {
    event.preventDefault();
    setManualLoading(true);
    setManualError("");
    setManualResult(null);

    try {
      const response = await fetch(`${API_URL}/api/manual-energy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          daily_usage_kwh: Number(dailyUsage),
          price_per_kwh: Number(pricePerKwh),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail?.[0]?.msg || data.detail || "Calculation failed.");
      }

      setManualResult(data);
    } catch (error) {
      setManualError(error.message || "Backend connection failed.");
    } finally {
      setManualLoading(false);
    }
  }

  async function detectAnomaly(event) {
    event.preventDefault();
    setAnomalyLoading(true);
    setAnomalyError("");
    setAnomalyResult(null);

    try {
      const response = await fetch(`${API_URL}/api/anomaly`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usage_kwh: Number(usage),
          typical_usage_kwh: Number(typical),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail?.[0]?.msg || data.detail || "Detection failed.");
      }

      setAnomalyResult(data);
    } catch (error) {
      setAnomalyError(error.message || "Could not connect to the backend.");
    } finally {
      setAnomalyLoading(false);
    }
  }

  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Manual Energy Input", icon: "＋" },
    { name: "Energy Analytics", icon: "▥" },
    { name: "AI Predictions", icon: "⌁" },
    { name: "Anomaly Detection", icon: "⚠" },
    { name: "Recommendations", icon: "✧" },
  ];

  function changePage(name) {
    setActivePage(name);
    setApiError("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🌱</div>
          <div>
            <h2>EcoMind AI</h2>
            <p>Smart Energy Optimization</p>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav className="navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => changePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="online-dot" />
          Backend API
          <strong>Connected*</strong>
          <small>*Connection is checked when data is requested.</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Monitor, predict and optimize your energy consumption.</p>
          </div>
          <div className="date-label">
            <span>◷</span> {new Date().toLocaleDateString()}
          </div>
        </header>

        {apiError && (
          <div className="error-message">
            {apiError} Check that the backend is running on port 8000.
          </div>
        )}

        {loading && activePage === "Dashboard" && (
          <p className="info-message">Loading dashboard data...</p>
        )}

        {activePage === "Dashboard" && (
          <>
            <section className="welcome-card">
              <div>
                <span className="eyebrow">ENERGY OVERVIEW</span>
                <h2>Make energy use smarter.</h2>
                <p>Track consumption and discover ways to reduce energy costs.</p>
                <button
                  className="primary-button"
                  onClick={() => changePage("Manual Energy Input")}
                >
                  Calculate Energy Cost →
                </button>
              </div>
              <div className="welcome-illustration">🌿</div>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span className="stat-icon">⚡</span>
                <p>Daily Energy Usage</p>
                <h2>
                  {energy ? energy.daily_usage_kwh : "--"}{" "}
                  <small>kWh</small>
                </h2>
                <span className="muted">Demo dashboard value</span>
              </article>

              <article className="stat-card">
                <span className="stat-icon">₹</span>
                <p>Monthly Energy Cost</p>
                <h2>
                  {energy
                    ? `₹${Number(energy.monthly_bill_rupees).toLocaleString("en-IN")}`
                    : "--"}
                </h2>
                <span className="muted">Demo dashboard value</span>
              </article>

              <article className="stat-card">
                <span className="stat-icon">◉</span>
                <p>System Status</p>
                <h2 className="status-text">
                  {apiError ? "Check API" : energy ? "Online" : "Loading"}
                </h2>
                <span className="muted">
                  {energy ? energy.message : "Waiting for API"}
                </span>
              </article>
            </section>

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>Quick Actions</h2>
                  <p>Choose a feature to continue.</p>
                </div>
              </div>
              <div className="quick-grid">
                <button onClick={() => changePage("Manual Energy Input")}>
                  <span>＋</span>
                  <strong>Manual Energy Input</strong>
                  <small>Calculate energy cost</small>
                </button>
                <button onClick={loadForecast}>
                  <span>⌁</span>
                  <strong>AI Predictions</strong>
                  <small>View a 24-hour forecast</small>
                </button>
                <button onClick={() => changePage("Anomaly Detection")}>
                  <span>⚠</span>
                  <strong>Anomaly Detection</strong>
                  <small>Check unusual usage</small>
                </button>
                <button onClick={() => changePage("Recommendations")}>
                  <span>✧</span>
                  <strong>Recommendations</strong>
                  <small>Energy-saving tips</small>
                </button>
              </div>
            </section>
          </>
        )}

        {activePage === "Manual Energy Input" && (
          <section className="content-card feature-card">
            <div className="section-heading">
              <div>
                <h2>Manual Energy Calculator</h2>
                <p>Enter your daily electricity usage and tariff.</p>
              </div>
              <span className="large-feature-icon">⚡</span>
            </div>

            <form onSubmit={calculateEnergy} className="energy-form">
              <label>
                Daily energy usage (kWh)
                <input
                  type="number"
                  min="0.01"
                  max="100000"
                  step="any"
                  value={dailyUsage}
                  onChange={(e) => setDailyUsage(e.target.value)}
                  required
                />
              </label>

              <label>
                Electricity price (₹ per kWh)
                <input
                  type="number"
                  min="0.01"
                  max="1000"
                  step="any"
                  value={pricePerKwh}
                  onChange={(e) => setPricePerKwh(e.target.value)}
                  required
                />
              </label>

              <button className="primary-button" disabled={manualLoading}>
                {manualLoading ? "Calculating..." : "Calculate Cost"}
              </button>
            </form>

            {manualError && <p className="error-message">{manualError}</p>}

            {manualResult && (
              <div className="result-grid">
                <Result label="Daily Usage" value={`${manualResult.daily_usage_kwh} kWh`} />
                <Result label="Monthly Usage" value={`${manualResult.monthly_usage_kwh} kWh`} />
                <Result label="Daily Cost" value={`₹${manualResult.daily_cost_rupees}`} />
                <Result label="Monthly Cost" value={`₹${manualResult.monthly_cost_rupees}`} />
                <div className="recommendation-box">
                  <strong>Recommendation</strong>
                  <p>{manualResult.recommendation}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {activePage === "Energy Analytics" && (
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>Energy Analytics</h2>
                <p>Current demo data returned by the backend.</p>
              </div>
            </div>
            {energy ? (
              <div className="result-grid">
                <Result label="Daily Usage" value={`${energy.daily_usage_kwh} kWh`} />
                <Result label="Monthly Cost" value={`₹${Number(energy.monthly_bill_rupees).toLocaleString("en-IN")}`} />
                <Result label="Data Status" value={energy.status} />
              </div>
            ) : (
              <p className="info-message">No energy data is available yet.</p>
            )}
            <p className="info-message">
              These dashboard values are demo data, not readings from a real electricity meter.
            </p>
          </section>
        )}

        {activePage === "AI Predictions" && (
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>24-Hour Energy Forecast</h2>
                <p>Predictions from your trained Random Forest model.</p>
              </div>
              <button className="primary-button" onClick={loadForecast}>
                Refresh Forecast
              </button>
            </div>

            {forecast.length === 0 ? (
              <div className="empty-state">
                <span>⌁</span>
                <p>Click Refresh Forecast to load predictions.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Predicted Usage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.map((item, index) => (
                      <tr key={`${item.time}-${index}`}>
                        <td>
                          {new Date(item.time).toLocaleString([], {
                            dateStyle: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td>{item.predicted_kwh} kWh</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="info-message">
              Forecast values currently use placeholder historical inputs, so treat them as illustrative.
            </p>
          </section>
        )}

        {activePage === "Anomaly Detection" && (
          <section className="content-card feature-card">
            <div className="section-heading">
              <div>
                <h2>Energy Anomaly Detection</h2>
                <p>Compare current usage with your typical energy consumption.</p>
              </div>
              <span className="large-feature-icon">⚠</span>
            </div>

            <form onSubmit={detectAnomaly} className="energy-form">
              <label>
                Current energy usage (kWh)
                <input
                  type="number"
                  min="0"
                  max="100000"
                  step="any"
                  value={usage}
                  onChange={(e) => setUsage(e.target.value)}
                  required
                />
              </label>

              <label>
                Typical energy usage (kWh)
                <input
                  type="number"
                  min="0.01"
                  max="100000"
                  step="any"
                  value={typical}
                  onChange={(e) => setTypical(e.target.value)}
                  required
                />
              </label>

              <button className="primary-button" disabled={anomalyLoading}>
                {anomalyLoading ? "Checking..." : "Detect Anomaly"}
              </button>
            </form>

            {anomalyError && <p className="error-message">{anomalyError}</p>}

            {anomalyResult && (
              <div
                className={`anomaly-result ${
                  anomalyResult.status === "Anomaly Detected"
                    ? "anomaly-danger"
                    : anomalyResult.status === "Unusually Low"
                    ? "anomaly-warning"
                    : "anomaly-normal"
                }`}
              >
                <span className="result-symbol">
                  {anomalyResult.status === "Anomaly Detected"
                    ? "⚠"
                    : anomalyResult.status === "Unusually Low"
                    ? "↓"
                    : "✓"}
                </span>
                <div>
                  <h3>{anomalyResult.status}</h3>
                  <p>{anomalyResult.message}</p>
                  <p>
                    Current usage: <strong>{anomalyResult.usage_kwh} kWh</strong>
                  </p>
                  <p>
                    Typical usage: <strong>{anomalyResult.typical_usage_kwh} kWh</strong>
                  </p>
                  <p>
                    Difference: <strong>{anomalyResult.difference_percent}%</strong>
                  </p>
                </div>
              </div>
            )}

            <p className="info-message">
              This version uses a threshold-based rule: above 150% of typical usage is flagged as high,
              and below 50% is flagged as unusually low. It is not a trained anomaly-detection model.
            </p>
          </section>
        )}

        {activePage === "Recommendations" && (
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>Smart Energy Recommendations</h2>
                <p>Practical steps to help reduce electricity consumption.</p>
              </div>
              <span className="large-feature-icon">✧</span>
            </div>
            <div className="tips-list">
              <Tip title="Switch off unused appliances">
                Turn off lights, fans and devices when they are not needed.
              </Tip>
              <Tip title="Use energy-efficient lighting">
                Consider LED bulbs where suitable.
              </Tip>
              <Tip title="Monitor high-power appliances">
                Review air conditioners, heaters and other high-power equipment.
              </Tip>
              <Tip title="Compare your consumption">
                Use Manual Energy Input and Anomaly Detection to review your readings.
              </Tip>
            </div>
          </section>
        )}

        <footer className="footer">
          EcoMind AI · Smart Energy Optimization · Academic project prototype
        </footer>
      </main>
    </div>
  );
}

function Result({ label, value }) {
  return (
    <div className="result-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Tip({ title, children }) {
  return (
    <div className="tip-item">
      <span className="tip-check">✓</span>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export default App;

