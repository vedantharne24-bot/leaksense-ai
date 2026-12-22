from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import os
import random
import json
import numpy as np
import pandas as pd
import io
from datetime import datetime
from sklearn.ensemble import IsolationForest
import requests

app = FastAPI()

# Enable CORS for React frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# 1. GLOBAL DATABASES & AI INITIALIZATION
# ==========================================

# Isolation Forest Baseline: [Pressure, Flow, Vibration, Acoustic, Temp]
# 500 readings from the same healthy ranges the live simulation uses. Four hand-typed
# rows were too few: that model missed every moderate leak.
NORMAL_LOW = [38.0, 98.0, 1.0, 20.0, 17.0]
NORMAL_HIGH = [42.0, 102.0, 2.0, 30.0, 19.5]
normal_baseline = np.random.default_rng(42).uniform(NORMAL_LOW, NORMAL_HIGH, size=(500, 5))
ai_model = IsolationForest(n_estimators=200, contamination=0.005, random_state=42)
ai_model.fit(normal_baseline)

def is_healthy(readings):
    """True when all five readings are inside the healthy ranges."""
    return all(low <= value <= high for low, value, high in zip(NORMAL_LOW, readings, NORMAL_HIGH))

def find_leaks(readings):
    """One True/False per row. The forest catches leaks that move several sensors at once.
    It often misses a change in only one or two, so any reading far outside its healthy range also counts."""
    readings = np.asarray(readings, dtype=float)
    low, high = np.array(NORMAL_LOW), np.array(NORMAL_HIGH)
    margin = (high - low) / 2
    far_outside = ((readings < low - margin) | (readings > high + margin)).any(axis=1)
    return (ai_model.predict(readings) == -1) | far_outside

# Phone alerts go to this ntfy.sh topic. Anyone who knows the name can read and send
# alerts, so pick a hard-to-guess one and keep it out of GitHub. Not set = no alerts.
NTFY_TOPIC = os.getenv("NTFY_TOPIC", "")

def notify(title, message, priority, tags):
    """Sends a phone alert. Returns True only when ntfy.sh accepted it."""
    if not NTFY_TOPIC:
        return False
    try:
        response = requests.post(
            f"https://ntfy.sh/{NTFY_TOPIC}",
            data=message.encode("utf-8"),
            # Titles have emoji, which only work in a header as UTF-8 bytes.
            headers={"Title": title.encode("utf-8"), "Priority": priority, "Tags": tags},
            timeout=5,
        )
        return response.ok
    except requests.RequestException as error:
        print(f"Phone alert failed: {error}")
        return False

# SCADA Memory for valve overrides
isolated_nodes = {}

# Historical Database for Predictive Solver (5D Math)
solved_cases = [
    {
        "id": "CASE-A1", "sensors": {"p": 10.0, "f": 230.0, "v": 14.0, "a": 98.0, "t": 15.0},
        "severity": "CRITICAL", "issue": "Major Pipeline Fracture (Burst)",
        "fix": "Full Section Replacement & Trenching",
        "time": "8 Hours", "labor": "5 Technicians, 1 Excavator", "cost": "₹15,000",
        "past_location": "Pune Industrial Zone"
    },
    {
        "id": "CASE-B2", "sensors": {"p": 32.5, "f": 110.0, "v": 7.2, "a": 48.0, "t": 17.0},
        "severity": "MODERATE", "issue": "Joint Gasket Failure (Micro-leak)",
        "fix": "Gasket Replacement & Polymer Sealant",
        "time": "3 Hours", "labor": "2 Technicians", "cost": "₹2,500",
        "past_location": "Nagpur Residential"
    },
    {
        "id": "CASE-C3", "sensors": {"p": 39.0, "f": 102.0, "v": 18.5, "a": 85.0, "t": 19.2},
        "severity": "HIGH", "issue": "Pump Motor Cavitation (Vibration Spike)",
        "fix": "Recalibrate Motor & Replace Bearings",
        "time": "4 Hours", "labor": "2 Mechanical Engineers", "cost": "₹6,500",
        "past_location": "Mumbai Sub-station"
    },
    {
        "id": "CASE-D4", "sensors": {"p": 55.0, "f": 80.0, "v": 2.0, "a": 30.0, "t": 18.0},
        "severity": "HIGH", "issue": "Valve Blockage / Overpressure Risk",
        "fix": "Flush Line & Replace Pressure Relief Valve",
        "time": "2 Hours", "labor": "1 Technician", "cost": "₹1,200",
        "past_location": "Amravati Central"
    },
    {
        "id": "CASE-E5", "sensors": {"p": 40.0, "f": 100.0, "v": 1.5, "a": 25.0, "t": 35.0},
        "severity": "MODERATE", "issue": "Thermal Expansion Anomaly",
        "fix": "Install Expansion Joint & Coolant Flush",
        "time": "5 Hours", "labor": "3 Technicians", "cost": "₹8,000",
        "past_location": "Pune IT Park"
    },
    {
        "id": "CASE-F6", "sensors": {"p": 40.0, "f": 100.0, "v": 1.5, "a": 25.0, "t": 18.0},
        "severity": "SAFE", "issue": "System Operating Nominally",
        "fix": "No Action Required. Continue Monitoring.",
        "time": "0 Hours", "labor": "None", "cost": "₹0",
        "past_location": "All Sectors"
    }
]

# Historical Incident Logs (For the Audit Trail Tab)
historical_incident_logs = [
    {"id": "INC-084", "date": "2026-02-25 14:30", "city": "Amravati", "node": "AMR-04", "severity": "Critical", "p_drop": "-65%", "f_spike": "+110%", "fix": "Replaced 4-inch pipe section", "status": "Resolved"},
    {"id": "INC-083", "date": "2026-02-22 09:15", "city": "Pune", "node": "PUN-02", "severity": "Moderate", "p_drop": "-18%", "f_spike": "+25%", "fix": "Tightened mounting bolts", "status": "Resolved"},
    {"id": "INC-082", "date": "2026-02-20 22:45", "city": "Nagpur", "node": "NAG-09", "severity": "High", "p_drop": "-45%", "f_spike": "+60%", "fix": "Patched puncture & applied sealant", "status": "Resolved"},
    {"id": "INC-081", "date": "2026-02-18 11:10", "city": "Mumbai", "node": "MUM-01", "severity": "Critical", "p_drop": "-80%", "f_spike": "+150%", "fix": "Main valve replacement", "status": "Resolved"},
    {"id": "INC-080", "date": "2026-02-15 16:20", "city": "Amravati", "node": "AMR-07", "severity": "Moderate", "p_drop": "-20%", "f_spike": "+15%", "fix": "Replaced deteriorated gasket", "status": "Resolved"}
]

# Generate Map Nodes
cities_centers = {
    "Amravati": (20.9320, 77.7523),
    "Pune": (18.5204, 73.8567),
    "Mumbai": (19.0760, 72.8777),
    "Nagpur": (21.1458, 79.0882)
}
nodes = []
for city, (base_lat, base_lng) in cities_centers.items():
    for i in range(1, 11):
        nodes.append({
            "id": f"{city[:3].upper()}-{i:02d}", "city": city,
            "lat": base_lat + random.uniform(-0.03, 0.03),
            "lng": base_lng + random.uniform(-0.03, 0.03)
        })

# ==========================================
# 2. REST API ENDPOINTS
# ==========================================

@app.post("/api/isolate/{node_id}")
def toggle_isolate(node_id: str):
    """Handles SCADA valve overrides and sends mobile push notifications via ntfy.sh"""
    
    if node_id in isolated_nodes:
        del isolated_nodes[node_id] # Open valve
        
        # Send 'Resolved' Mobile Notification
        notify("SCADA: Flow Restored", f"Valve successfully opened for {node_id}. Grid stabilized.", "default", "white_check_mark")
        
        return {"status": "valve_opened", "node": node_id}
        
    else:
        # Generate Routing Physics for the diversion
        prefix = node_id.split('-')[0]
        routing_data = {
            "flowSaved": round(random.uniform(220, 250), 1),
            "divertTo": f"{prefix}-03",
            "bypassValve": f"V-{random.randint(100, 999)}",
            "time": datetime.now().strftime("%I:%M:%S %p")
        }
        isolated_nodes[node_id] = routing_data
        
        # Send 'CRITICAL' Mobile Notification
        notify(
            "SCADA: Valve Isolated",
            f"EMERGENCY OVERRIDE: {node_id} isolated. {routing_data['flowSaved']} L/m diverted to {routing_data['divertTo']} via {routing_data['bypassValve']}.",
            "urgent", "warning,rotating_light",
        )
        
        return {"status": "valve_closed", "node": node_id}

# --- NEW DISPATCH ENDPOINT ADDED HERE ---
@app.post("/api/dispatch/{node_id}")
def dispatch_team(node_id: str, severity: str, equipment: str):
    """Sends dynamic resource allocation alerts to the municipal field teams"""
    
    # 1. AI Logic for Critical vs Moderate Leaks
    if severity.upper() == "CRITICAL":
        priority = "urgent"
        tags = "construction_worker,rotating_light,warning"
        title = f"🚨 URGENT: Major Burst at {node_id}"
        message = f"CRITICAL LEAK DETECTED.\nImmediate deployment required.\nResources Allocated: {equipment}\nStatus: SCADA Override Pending."
    else:
        priority = "high"
        tags = "toolbox,wrench,blue_car"
        title = f"⚙️ Work Order: {node_id}"
        message = f"Moderate pressure drop detected.\nResources Allocated: {equipment}\nStatus: Monitor and repair during next shift."

    # 2. Send the phone alert, and say honestly whether it went out
    alert_sent = notify(title, message, priority, tags)
        
    return {"status": "dispatched", "node": node_id, "resources": equipment, "alert_sent": alert_sent}

@app.get("/api/solve-today")
def solve_today(p: float, f: float, v: float, a: float, t: float):
    """Predictive Solver using Weighted 5-Dimensional Euclidean Distance"""
    if is_healthy([p, f, v, a, t]):
        return {"analysis": None, "message": "These readings are normal. No repair needed."}

    best_match = None
    min_dist = float('inf')
    
    # WEIGHTS: Normalize variables so large numbers (flow) don't overshadow small ones (vibration)
    weights = {
        "p": 1.5,  
        "f": 0.2,  
        "v": 6.0,  
        "a": 0.5,  
        "t": 3.0   
    }
    
    for case in solved_cases:
        s = case["sensors"]
        dist = (
            (weights["p"] * (p - s['p']))**2 + 
            (weights["f"] * (f - s['f']))**2 + 
            (weights["v"] * (v - s['v']))**2 + 
            (weights["a"] * (a - s['a']))**2 + 
            (weights["t"] * (t - s['t']))**2
        )**0.5
        
        if dist < min_dist:
            min_dist = dist
            best_match = dict(case) 
            
    # Calculate Confidence Score based on proximity
    confidence = min(99, int(100 - (min_dist * 1.5)))
    if confidence < 45:
        return {"analysis": None, "message": "No past case is close to these readings. Send a team to inspect."}
    best_match["confidence"] = f"{confidence}%"
    
    return {"analysis": best_match}

@app.post("/api/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    """Processes historical CSV logs, calculates variances, and runs RUL prediction"""
    try:
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        required = ['pressure', 'flow', 'vibration', 'acoustic', 'temp']
        
        for col in required:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce')
        df = df.fillna(df.median(numeric_only=True))

        features = df[required].values
        predictions = find_leaks(features)
        
        anomalies_count = 0
        logs = []
        chart_data = []
        health_scores = []
        P_BASE, F_BASE, V_BASE = 40.0, 100.0, 1.5

        for i, is_anomaly in enumerate(predictions):
            row = df.iloc[i]
            if is_anomaly: anomalies_count += 1
            
            p_val, f_val, v_val = float(row['pressure']), float(row['flow']), float(row['vibration'])
            p_var = round(((p_val - P_BASE) / P_BASE) * 100)
            f_var = round(((f_val - F_BASE) / F_BASE) * 100)
            v_var = round(((v_val - V_BASE) / V_BASE) * 100)

            if i < 100:
                logs.append({
                    "row": i + 1, "status": "Leak Detected" if is_anomaly else "Normal",
                    "pressure": round(p_val, 1), "flow": round(f_val, 1), "vibration": round(v_val, 1),
                    "variances": {"p": p_var, "f": f_var, "v": v_var}
                })
                chart_data.append({
                    "entry": f"#{i+1}", "Pressure": round(p_val, 1), "Flow": round(f_val, 1),
                    "Vibration": round(v_val, 1), "Acoustic": round(float(row.get('acoustic', 25)), 1),
                    "Temp": round(float(row.get('temp', 18)), 1)
                })

            p_health = max(0, 100 - abs(p_val - 40) * 2)
            v_health = max(0, 100 - abs(v_val - 1.5) * 10)
            health_scores.append((p_health + v_health) / 2)

        avg_health = sum(health_scores) / len(health_scores) if health_scores else 100
        
        if anomalies_count > 15 or avg_health < 50:
            rul_time, urgency = "Immediate Replacement (0-7 Days)", "CRITICAL"
        elif anomalies_count > 5 or avg_health < 75:
            rul_time, urgency = "Replace within 1 to 3 Months", "HIGH"
        elif avg_health < 90:
            rul_time, urgency = "Monitor. Estimated 1-2 Years Remaining", "MODERATE"
        else:
            rul_time, urgency = "Pipes Healthy. 5+ Years Remaining", "SAFE"

        water_loss = anomalies_count * 850
        cost_loss = water_loss * 0.18

        return {
            "filename": file.filename, "total_rows": len(df), "anomalies": anomalies_count,
            "logs": logs, "chart_data": chart_data,
            "predictive_ai": {"health_score": round(avg_health, 1), "rul": rul_time, "urgency": urgency},
            "financial": {"loss": f"₹{int(cost_loss):,}", "water_wasted": f"{water_loss:,} L"},
            "report": {"issue": "Anomaly Detected" if anomalies_count > 0 else "System Stable", "fix": "Immediate Inspection Required" if anomalies_count > 5 else "Monitor Status"},
            "status": "Action Required" if anomalies_count > 5 else "Safe"
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/forecast/{city}")
def get_city_forecast(city: str):
    """Provides AI forecast and Remaining Useful Life per city"""
    h = random.uniform(70, 95)
    rul = round((h / 100) * 8.5, 1) 
    return {
        "health_score": round(h, 1), 
        "status_text": "Healthy" if h > 85 else "Monitoring", 
        "rul_years": f"{rul} Years",
        "trend_data": [{"day": f"T-{i}", "health": random.randint(80, 100)} for i in range(5)], 
        "simple_insight": {
            "why": "Vibration within bounds" if h > 85 else "Minor pressure drops detected", 
            "todo": "Routine check" if h > 85 else "Schedule maintenance"
        }
    }

@app.get("/api/roi")
def get_roi_stats():
    """Financial impact tracking and comparison data"""
    return {
        "water": "14,500 L", "money": "₹2,175", "carbon": "290 kg", "efficiency_boost": "26%",
        "chart_data": [
            {"month": "Jan", "without_ai": 45000, "with_ai": 12000},
            {"month": "Feb", "without_ai": 48000, "with_ai": 10500},
            {"month": "Mar", "without_ai": 52000, "with_ai": 9000},
            {"month": "Apr", "without_ai": 41000, "with_ai": 8500},
            {"month": "May", "without_ai": 58000, "with_ai": 7000},
            {"month": "Jun", "without_ai": 61000, "with_ai": 6500},
        ]
    }

@app.get("/api/history")
def get_history_logs():
    return historical_incident_logs


# ==========================================
# 3. WEBSOCKET ENGINE (Digital Twin SCADA)
# ==========================================

@app.websocket("/ws/sensors")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            live_data = []
            for node in nodes:
                # 1. SCADA OVERRIDE CHECK
                if node["id"] in isolated_nodes:
                    live_data.append({
                        "node_id": node["id"], "city": node["city"], "lat": node["lat"], "lng": node["lng"],
                        "status": "Isolated", "severity": "Secured", "equipment": "Maintenance En Route",
                        "routing": isolated_nodes[node["id"]], 
                        "sensors": {
                            "pressure": 0.0, "flow": 0.0, "vibration": 0.0, 
                            "acoustic": 10.0, "temp": 18.0 
                        }
                    })
                    continue 

                # 2. DEFAULT BASELINES
                p, f = random.uniform(38, 42), random.uniform(98, 102)
                v, a = random.uniform(1, 2), random.uniform(20, 30)
                t = random.uniform(18, 19.5)
                status, severity, equipment = "Normal", "Normal", "None"

                # 3. 🎓 VIT PRESENTATION DEMO SCENARIO (Amravati Smart Dispatch)
                if node["id"] == "AMR-01":
                    status, severity = "Active Leak", "Critical"
                    p, f = random.uniform(5, 10), random.uniform(220, 250) 
                    v, a = random.uniform(12, 15), random.uniform(100, 120)
                    equipment = "Heavy Excavator & 4 Workers"
                
                elif node["id"] == "AMR-02":
                    status, severity = "Active Leak", "Moderate"
                    p, f = random.uniform(28, 32), random.uniform(115, 125) 
                    v, a = random.uniform(4, 6), random.uniform(45, 60)
                    equipment = "Sealant Kit & 1 Technician"
                
                # 4. RANDOMIZATION FOR OTHER CITIES
                else:
                    is_leak = random.random() > 0.99 
                    if is_leak:
                        status, severity = "Active Leak", "Critical"
                        p, f = random.uniform(5, 15), random.uniform(180, 250)
                        equipment = "Standard Repair Kit"

                # APPEND LIVE NODE
                live_data.append({
                    "node_id": node["id"], "city": node["city"], "lat": node["lat"], "lng": node["lng"],
                    "status": status, "severity": severity, "equipment": equipment,
                    "sensors": {"pressure": round(p, 1), "flow": round(f, 1), "vibration": round(v, 1), "acoustic": round(a, 1), "temp": round(t, 1)}
                })

            await websocket.send_text(json.dumps(live_data))
            await asyncio.sleep(5) 
    except WebSocketDisconnect:
        pass  # The dashboard tab was closed.

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)