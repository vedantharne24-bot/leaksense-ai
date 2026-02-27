import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { motion } from 'framer-motion';
import { MapPin, Activity, Droplets, Wrench, Users, TrendingDown, TrendingUp, ShieldAlert, Lock, ArrowRightLeft, Unlock, CheckCircle } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Component to handle smooth map flying between cities
function MapController({ coords }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(coords, 13, { animate: true, duration: 1.5 });
  }, [coords, map]);
  return null;
}

// Baseline Engineering Metrics for Variance Calculation
const BASELINES = { pressure: 40.0, flow: 100.0, vibration: 1.5 };

function DigitalTwin() {
  const [sensorData, setSensorData] = useState([]);
  const [selectedCity, setSelectedCity] = useState("Pune"); 
  const [hoveredNode, setHoveredNode] = useState(null);
  
  // SCADA & Dispatch State
  const [isIsolating, setIsIsolating] = useState(false);
  const [diversionLog, setDiversionLog] = useState({});
  const [dispatchedTeams, setDispatchedTeams] = useState(new Set()); // NEW STATE

  const cityCoords = {
    "Amravati": [20.9320, 77.7523],
    "Pune": [18.5204, 73.8567],
    "Mumbai": [19.0760, 72.8777],
    "Nagpur": [21.1458, 79.0882]
  };

  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/sensors");
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data)) setSensorData(data);
      } catch (e) {
        console.error("Data parse error", e);
      }
    };
    
    return () => {
      if (ws.readyState === 1) ws.close();
      else ws.onopen = () => ws.close();
    };
  }, []);

  const cityNodes = Array.isArray(sensorData) 
    ? sensorData.filter(node => node?.city === selectedCity) 
    : [];
  
  const priorityLeaks = cityNodes
    .filter(node => node?.status === "Active Leak")
    .sort((a, b) => {
      const severityA = a?.severity || "High";
      const severityB = b?.severity || "High";
      return severityA === "Critical" ? -1 : (severityB === "Critical" ? 1 : 0);
    });

  const isolatedNodes = cityNodes.filter(node => node?.status === "Isolated");

  const getVariance = (current, baseline) => {
    if (!current) return 0;
    return Math.round(((current - baseline) / baseline) * 100);
  };

  // NEW: DISPATCH COMMAND
  const handleDispatchTeam = async (leak) => {
    // Optimistically update UI
    setDispatchedTeams(prev => new Set([...prev, leak.node_id]));

    try {
      await fetch(`http://127.0.0.1:8000/api/dispatch/${leak.node_id}?severity=${leak.severity}&equipment=${encodeURIComponent(leak.equipment || "Standard Repair Kit")}`, { 
        method: 'POST' 
      });
    } catch (err) {
      console.error("Dispatch Command Failed", err);
    }
  };

  // ISOLATE COMMAND (Close Valve)
  const handleIsolateNode = async (node) => {
    setIsIsolating(true);
    try {
      await fetch(`http://127.0.0.1:8000/api/isolate/${node.node_id}`, { method: 'POST' });
      
      const targetPrefix = node.node_id.split('-')[0];
      setDiversionLog(prev => ({
        ...prev,
        [node.node_id]: {
          flowSaved: node.sensors.flow,
          divertTo: `${targetPrefix}-03`,
          bypassValve: `V-${Math.floor(Math.random() * 800) + 100}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        }
      }));
    } catch (err) {
      console.error("SCADA Override Failed", err);
    } finally {
      setIsIsolating(false);
    }
  };

  // RESTORE COMMAND (Open Valve)
  const handleRestoreNode = async (nodeId) => {
    setIsIsolating(true);
    try {
      // The Python backend is a toggle, so hitting the same endpoint opens it back up
      await fetch(`http://127.0.0.1:8000/api/isolate/${nodeId}`, { method: 'POST' });
      
      // Clear the diversion log for this node so the UI resets
      setDiversionLog(prev => {
        const newLog = { ...prev };
        delete newLog[nodeId];
        return newLog;
      });
    } catch (err) {
      console.error("SCADA Restore Failed", err);
    } finally {
      setIsIsolating(false);
    }
  };

  return (
    <div className="flex h-full gap-4 p-2 bg-slate-50 font-sans overflow-hidden">
      
      {/* --- LEFT CONTROL PANEL --- */}
      <div className="w-[35%] flex flex-col gap-4 overflow-y-auto pr-1 custom-scrollbar pb-10">
        
        {/* 1. City Selection Grid */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-blue-100 shrink-0">
          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3">Target City Network</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.keys(cityCoords).map(city => (
              <button 
                key={city}
                onClick={() => {
                  setSelectedCity(city);
                  setHoveredNode(null); 
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${selectedCity === city ? 'bg-blue-600 text-white shadow-md' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Live Telemetry Panel */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-100 min-h-88 shrink-0 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-blue-900 flex items-center gap-2 text-sm"><Activity size={16}/> Live Telemetry</h3>
            <span className="text-[9px] bg-green-100 text-green-600 px-2 py-1 rounded-full font-bold uppercase tracking-tighter">Variance Engine Active</span>
          </div>
          
          {hoveredNode ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-500 font-medium">Node ID:</span>
                <span className="text-xs font-bold text-blue-600">{hoveredNode?.node_id || "Unknown"}</span>
              </div>

              <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                <MapPin size={12} className="text-blue-500"/>
                <p className="text-[10px] font-mono text-slate-600">
                  {(hoveredNode?.lat || 0).toFixed(5)}, {(hoveredNode?.lng || 0).toFixed(5)}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex flex-col relative overflow-hidden">
                  <p className="text-[8px] text-slate-400 font-bold uppercase text-center">Flow</p>
                  <p className="text-sm font-bold text-blue-700 text-center">{hoveredNode?.sensors?.flow || 0} L/m</p>
                  {(() => {
                    const variance = getVariance(hoveredNode?.sensors?.flow, BASELINES.flow);
                    const isSpike = variance > 10;
                    return (
                      <div className={`mt-1 flex items-center justify-center gap-1 text-[9px] font-black rounded px-1 py-0.5 ${isSpike ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
                        {isSpike ? <TrendingUp size={10} /> : null}
                        {variance > 0 ? `+${variance}%` : `${variance}%`}
                      </div>
                    );
                  })()}
                </div>

                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex flex-col relative overflow-hidden">
                  <p className="text-[8px] text-slate-400 font-bold uppercase text-center">Pressure</p>
                  <p className="text-sm font-bold text-blue-700 text-center">{hoveredNode?.sensors?.pressure || 0} PSI</p>
                  {(() => {
                    const variance = getVariance(hoveredNode?.sensors?.pressure, BASELINES.pressure);
                    const isDrop = variance < -15; 
                    return (
                      <div className={`mt-1 flex items-center justify-center gap-1 text-[9px] font-black rounded px-1 py-0.5 ${isDrop ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-400'}`}>
                        {isDrop ? <TrendingDown size={10} /> : null}
                        {variance}%
                      </div>
                    );
                  })()}
                </div>

                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                  <p className="text-[8px] text-slate-400 font-bold uppercase">Vibration</p>
                  <p className="text-sm font-bold text-blue-700">{hoveredNode?.sensors?.vibration || 0} Hz</p>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-center">
                  <p className="text-[8px] text-slate-400 font-bold uppercase">Acoustic</p>
                  <p className="text-sm font-bold text-blue-700">{hoveredNode?.sensors?.acoustic || 0} dB</p>
                </div>
              </div>
              
              <div className="bg-blue-50 p-2 rounded-lg border border-blue-100 flex justify-between items-center">
                  <p className="text-[9px] text-blue-400 font-bold uppercase tracking-widest">Liquid Temp</p>
                  <p className="text-sm font-bold text-blue-700">{hoveredNode?.sensors?.temp || 0} °C</p>
              </div>

              <div className={`p-2 rounded-xl border ${hoveredNode?.status === 'Normal' ? 'bg-blue-50 border-blue-100' : hoveredNode?.status === 'Isolated' ? 'bg-slate-800 border-slate-900' : 'bg-red-50 border-red-100'}`}>
                <p className={`text-[10px] font-bold flex items-center justify-between ${hoveredNode?.status === 'Isolated' ? 'text-white' : 'text-slate-700'}`}>
                   <span>
                     {hoveredNode?.status === "Normal" ? "✅ Parameters Optimal" : 
                      hoveredNode?.status === "Isolated" ? "🔒 VALVE SECURED (FLOW = 0)" : 
                      `🚨 ${hoveredNode?.status || 'Anomaly'}`}
                   </span>
                   {(hoveredNode?.status !== "Normal" && hoveredNode?.status !== "Isolated") && (
                     <span className="text-red-500 bg-white px-2 py-0.5 rounded font-black uppercase tracking-tight text-[8px]">Variance Limit Exceeded</span>
                   )}
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
              <Droplets size={40} className="mb-2 opacity-20"/>
              <p className="text-[10px] italic text-center px-6 leading-relaxed">Hover over a node in {selectedCity} for real-time telemetry</p>
            </div>
          )}
        </div>

        {/* 3. SECTION ONE: Active Threats (Smart Deployment) */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-red-100 flex-1 overflow-hidden flex flex-col min-h-60 border-t-4 border-t-red-500 shrink-0">
          <div className="flex justify-between items-center mb-4 shrink-0">
             <h3 className="font-bold text-red-600 flex items-center gap-2 text-sm"><Users size={16}/> Active Threats</h3>
             <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-full uppercase tracking-tighter">{priorityLeaks.length} DETECTED</span>
          </div>
          
          <div className="overflow-y-auto space-y-3 flex-1 pr-1 custom-scrollbar">
            {priorityLeaks.length > 0 ? priorityLeaks.map((leak, index) => {
              const severity = leak?.severity || "High";
              const p_variance = getVariance(leak?.sensors?.pressure, BASELINES.pressure);
              const f_variance = getVariance(leak?.sensors?.flow, BASELINES.flow);
              const isPrimary = index === 0;

              return (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                key={leak?.node_id || index} 
                className={`p-4 rounded-xl border-l-4 shadow-sm shrink-0 relative overflow-hidden ${
                  severity === 'Critical' ? 'bg-red-50 border-red-500' : 'bg-orange-50 border-orange-500'
                }`}
              >
                {isPrimary && (
                  <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-2 py-1 rounded-bl-lg animate-pulse flex items-center gap-1 shadow-md">
                    <span>📡</span> SMS DISPATCHED
                  </div>
                )}

                <div className="flex justify-between items-start mt-2">
                  <p className="text-sm font-black text-slate-800">{leak?.node_id || "Unknown Node"}</p>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded shadow-sm ${
                    severity === 'Critical' ? 'bg-red-600 text-white' : 'bg-orange-500 text-white'
                  }`}>
                    {String(severity).toUpperCase()} PRIORITY
                  </span>
                </div>
                
                <div className="flex gap-2 mt-2 mb-2">
                  <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm">
                    <TrendingDown size={10} className="text-red-500"/>
                    <span className="text-[10px] font-black text-red-600 tracking-tight">P: {p_variance}%</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm">
                    <TrendingUp size={10} className="text-orange-500"/>
                    <span className="text-[10px] font-black text-orange-600 tracking-tight">F: +{f_variance}%</span>
                  </div>
                </div>

                <div className={`mt-3 pt-3 border-t ${isPrimary ? 'border-red-200' : 'border-orange-200'}`}>
                  <p className={`text-[10px] font-black mb-1 ${isPrimary ? 'text-red-700' : 'text-orange-700'}`}>
                    {isPrimary ? "🚨 ACTION: IMMEDIATE INTERVENTION" : "⏳ ACTION: QUEUED FOR NEXT SHIFT"}
                  </p>
                  <div className="flex items-center gap-2 mt-1 bg-white p-2 rounded-lg border border-slate-100 mb-3">
                    <Wrench size={12} className={isPrimary ? 'text-red-500' : 'text-orange-400'}/>
                    <p className="text-[10px] text-slate-700 font-medium">
                      <b className="text-slate-900">Resource:</b> {leak?.equipment || "Standard Repair Kit"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    {/* NEW: DISPATCH BUTTON */}
                    <button 
                      onClick={() => handleDispatchTeam(leak)}
                      disabled={dispatchedTeams.has(leak.node_id)}
                      className={`w-full py-2.5 rounded-lg font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-sm ${
                        dispatchedTeams.has(leak.node_id) 
                          ? 'bg-emerald-100 text-emerald-600 border border-emerald-200' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
                      }`}
                    >
                      {dispatchedTeams.has(leak.node_id) ? "✅ Crew Dispatched" : "📡 Dispatch Field Team"}
                    </button>

                    {/* SCADA OVERRIDE BUTTON */}
                    <button 
                      onClick={() => handleIsolateNode(leak)}
                      disabled={isIsolating}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                    >
                      <ShieldAlert size={14} className="text-red-400" />
                      Initiate SCADA Override
                    </button>
                  </div>
                </div>
              </motion.div>
            )}) : (
              <div className="text-center py-10 opacity-30 h-full flex flex-col justify-center">
                <p className="text-xs font-bold tracking-widest uppercase">Grid Stable</p>
                <p className="text-[10px] mt-1">Scanning {selectedCity} for anomalies...</p>
              </div>
            )}
          </div>
        </div>

        {/* 4. SECTION TWO: Dedicated SCADA Routing Panel */}
        <div className="bg-slate-900 p-5 rounded-2xl shadow-xl border border-slate-700 shrink-0 flex flex-col text-white">
          <div className="flex justify-between items-center mb-4 shrink-0">
             <h3 className="font-black text-blue-400 flex items-center gap-2 text-sm tracking-wide"><ArrowRightLeft size={16}/> SCADA Routing Control</h3>
             <span className="text-[9px] font-black bg-slate-800 text-slate-400 px-2 py-1 rounded-full uppercase tracking-widest">{isolatedNodes.length} SECURED</span>
          </div>
          
          <div className="space-y-3">
            {isolatedNodes.length > 0 ? isolatedNodes.map((node, index) => {
              const routing = diversionLog[node.node_id];

              return (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }}
                key={node?.node_id || index} 
                className="p-4 rounded-xl bg-slate-800 border border-slate-700 shadow-inner"
              >
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Lock size={14} className="text-emerald-400" />
                    <p className="text-sm font-black text-slate-100">{node?.node_id}</p>
                  </div>
                  <span className="text-[8px] font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle size={10} />
                    SECURED
                  </span>
                </div>

                {routing ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-bold uppercase tracking-widest">Flow Diverted:</span>
                      <span className="font-black text-blue-400">{routing.flowSaved} L/m</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-bold uppercase tracking-widest">Bypass Valve:</span>
                      <span className="font-black text-orange-400">{routing.bypassValve}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-bold uppercase tracking-widest">Target Node:</span>
                      <span className="font-black text-slate-100 bg-slate-700 px-1.5 rounded">{routing.divertTo}</span>
                    </div>
                    
                    {/* RESTORE VALVE BUTTON */}
                    <div className="mt-4 pt-3 border-t border-slate-700">
                      <button 
                        onClick={() => handleRestoreNode(node.node_id)}
                        disabled={isIsolating}
                        className="w-full bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 py-2 rounded-lg font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                      >
                        <Unlock size={14} />
                        Repair Complete - Open Valve
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-400 font-bold animate-pulse">Calculating routing physics...</p>
                )}
              </motion.div>
            )}) : (
               <div className="text-center py-6 opacity-40">
                 <p className="text-[10px] font-black tracking-widest uppercase">No Active Diversions</p>
               </div>
            )}
          </div>
        </div>
      </div>

      {/* --- RIGHT MAP PANEL --- */}
      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-blue-100 overflow-hidden relative min-h-full">
        <div className="absolute top-6 left-6 z-[1000] bg-white/80 backdrop-blur-md px-5 py-2 rounded-2xl shadow-xl border border-blue-50 flex items-center gap-3">
          <MapPin size={18} className="text-blue-600"/>
          <div>
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">Interactive Twin</p>
            <p className="text-sm font-black text-blue-900 tracking-tight">{selectedCity} Network</p>
          </div>
        </div>
        
        <MapContainer center={cityCoords[selectedCity]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
          <MapController coords={cityCoords[selectedCity]} />

          {cityNodes.map((node, index) => {
            if (!node || !node.lat || !node.lng) return null; 

            let color = "#3b82f6"; 
            if (node.status === "Active Leak") color = "#ef4444"; 
            if (node.status === "Isolated") color = "#1e293b"; 

            return (
              <CircleMarker 
                key={node.node_id || index}
                center={[node.lat, node.lng]} 
                radius={node.status === "Normal" ? 8 : 14}
                pathOptions={{ 
                  color: color, 
                  fillColor: color, 
                  fillOpacity: node.status === "Normal" ? 0.6 : 0.9,
                  weight: node.status === "Normal" ? 1 : 4
                }}
                eventHandlers={{
                  mouseover: () => setHoveredNode(node),
                  mouseout: () => setHoveredNode(null)
                }}
              >
                <Tooltip direction="top" offset={[0, -10]}>
                  <div className="text-[10px] font-bold">Node {node.node_id || 'Unknown'}</div>
                </Tooltip>
              </CircleMarker>
            )
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default DigitalTwin;