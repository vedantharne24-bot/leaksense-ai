# 💧 LeakSense AI: Smart In-Situ Resource Utilization Planner

> **HackGenX 2026 Submission by Team Arc**
> Transforming urban water infrastructure from reactive maintenance to predictive intelligence with Active SCADA Control.

![React](https://img.shields.io/badge/Frontend-React_18-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![ML](https://img.shields.io/badge/AI-Isolation_Forest-orange)
![Status](https://img.shields.io/badge/Status-Hackathon_Ready-success)

## ⚠️ The Problem
Urban water distribution systems lose nearly **30–40%** of treated water due to undetected leaks. Current monitoring systems are "Read-Only"—they alert operators after the pressure drops, but provide no predictive insight or autonomous control to stop the loss while field teams are en route.

## 💡 The Solution: Predict. Prevent. Preserve.
LeakSense AI is an end-to-end IIoT (Industrial Internet of Things) dashboard. It streams live 5-factor sensor data to detect anomalies, predicts pipeline Remaining Useful Life (RUL), and features an **Active SCADA Override** to remotely isolate pipes and reroute water instantly.

### ✨ Key Features
* **Live Digital Twin:** Real-time WebSockets streaming Flow, Pressure, Vibration, Acoustic, and Temperature data.
* **Active SCADA Control:** Remotely isolate a compromised node with a virtual "Kill Switch," immediately rerouting flow to stabilize the grid.
* **Smart Dispatch (ntfy.sh):** Push notifications dynamically sent to mobile phones detailing resource allocation (e.g., Heavy Excavator vs. Sealant Kit).
* **Predictive Solver:** A 5-Dimensional Euclidean Distance algorithm that matches current anomalies to historical cases to prescribe the exact repair strategy.
* **Neural Batch Audit:** Upload historical CSV logs for bulk anomaly detection using an `IsolationForest` ML model, complete with 1-click PDF Report Generation.
* **Role-Based Access Control (RBAC):** UI locked down between "Admin" and "Operator" views to prevent unauthorized infrastructure manipulation.

---

## ⚙️ How to Run the Project Locally

### 1. Start the Python AI Backend
Navigate to the backend directory and install dependencies:
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
The backend will run on http://127.0.0.1:8000

Run the tests with `python -m unittest test_main`.

### 2. Start the React Frontend
Open a new terminal, navigate to the frontend directory:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on http://localhost:5173 (or 3000)

### 3. Test the Mobile Alerts
To test the live SCADA Dispatch alerts:

Download the free ntfy app on iOS/Android.

Pick a hard-to-guess topic name, subscribe to it in the app, and set it before starting the backend: `set NTFY_TOPIC=your-topic-name` (PowerShell: `$env:NTFY_TOPIC="your-topic-name"`). Without it, everything else works but no alerts are sent.

Click "Dispatch Field Team" or "Initiate SCADA Override" in the Digital Twin to receive live push notifications.

## 🧪 What is simulated
The live sensor stream, the city forecast and the ROI figures are demo data, not readings from real pipes. The CSV audit runs the real model on the file you upload.

## 👥 Team Arc
Vedant Bhushan Harne - ML Developer

Sharvi Yogesh Pednekar - Presentation & Documentation Lead

Poorva Narendra Zope - Frontend Developer

Sai Rajesh Vispute - Backend Developer