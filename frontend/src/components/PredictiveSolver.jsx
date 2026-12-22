import React, { useState } from 'react';
import { 
  Search, 
  Clock, 
  Users, 
  IndianRupee, 
  ShieldAlert, 
  Activity, 
  Wrench, 
  History,
  AlertTriangle
} from 'lucide-react';

function PredictiveSolver() {
  const [data, setData] = useState({ p: 40, f: 100, v: 2, a: 25, t: 18 });
  const [solution, setSolution] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSolve = async () => {
    setLoading(true);
    try {
      // Sending all 5 variables to the Euclidean Matching Engine in main.py
      const res = await fetch(
        `http://127.0.0.1:8000/api/solve-today?p=${data.p}&f=${data.f}&v=${data.v}&a=${data.a}&t=${data.t}`
      );
      const result = await res.json();
      setSolution(result.analysis);
      setMessage(result.message || '');
    } catch (err) {
      console.error("Solver connection failed", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full p-8 bg-slate-50 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full grid grid-cols-12 gap-8 pb-10">
        
        {/* 1. INPUT PANEL: Today's Symptoms */}
        <div className="col-span-4 bg-white p-8 rounded-[45px] shadow-sm border border-slate-100 flex flex-col gap-6 h-fit sticky top-0">
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-800 mb-1">Incident Input</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase italic">Input current sensor readings</p>
          </div>

          <div className="space-y-4">
            {Object.keys(data).map((key) => (
              <div key={key} className="relative group">
                <label className="text-[9px] font-black uppercase text-slate-400 absolute top-2 left-4 z-10 transition-colors group-focus-within:text-blue-500">
                  {key === 'p' ? 'Pressure (PSI)' : key === 'f' ? 'Flow (L/m)' : key === 'v' ? 'Vibration (Hz)' : key === 'a' ? 'Acoustic (dB)' : 'Temp (°C)'}
                </label>
                <input 
                  type="number" 
                  className="w-full pt-6 pb-2 px-4 bg-slate-50 rounded-2xl font-bold text-slate-800 border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none transition-all"
                  value={data[key]}
                  onChange={(e) => setData({...data, [key]: parseFloat(e.target.value) || 0})}
                />
              </div>
            ))}
          </div>

          <button 
            onClick={handleSolve} 
            disabled={loading}
            className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-blue-600 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {loading ? <Activity className="animate-spin" size={18}/> : <Search size={18}/>}
            {loading ? "Matching Patterns..." : "Find Solution"}
          </button>
        </div>

        {/* 2. RESULTS PANEL: Historical Resolution */}
        <div className="col-span-8 space-y-6">
          {solution ? (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-6">
              
              {/* Main Solution Card */}
              <div className="bg-white rounded-[50px] shadow-xl border border-slate-100 overflow-hidden relative group">
                <div className={`p-10 text-white flex justify-between items-start transition-colors duration-500 ${
                  solution.severity === 'CRITICAL' ? 'bg-red-600' : 'bg-orange-500'
                }`}>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                        {solution.severity} Priority Match Detected
                      </span>
                    </div>
                    <h2 className="text-4xl font-black italic uppercase tracking-tighter">{solution.issue}</h2>
                    <p className="text-white/80 font-bold text-lg">Resolved by: {solution.fix}</p>
                  </div>
                  <ShieldAlert size={60} className="opacity-20 group-hover:scale-110 transition-transform" />
                </div>

                <div className="p-10 bg-slate-50/50 border-t border-slate-100 italic text-slate-500 text-xs font-medium">
                  Note: This solution was successfully applied at <span className="text-slate-800 font-black tracking-tight">{solution.past_location}</span> with similar sensor patterns.
                </div>
              </div>

              {/* Resource Requirements Grid */}
              <div className="grid grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl w-fit mb-4"><Clock size={28}/></div>
                  <p className="text-2xl font-black text-slate-800 leading-none">{solution.time}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest">Est. Downtime</p>
                </div>

                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-4 bg-green-50 text-green-600 rounded-2xl w-fit mb-4"><Users size={28}/></div>
                  <p className="text-2xl font-black text-slate-800 leading-none">{solution.labor}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest">Field Personnel</p>
                </div>

                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl w-fit mb-4"><IndianRupee size={28}/></div>
                  <p className="text-2xl font-black text-slate-800 leading-none">{solution.cost}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest">Material Costs</p>
                </div>
              </div>

              {/* Engineering Action Item */}
              <div className="bg-blue-600 p-8 rounded-[45px] text-white flex items-center justify-between group cursor-default">
                <div className="flex items-center gap-6">
                  <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md">
                    <Wrench size={32} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Action Command</p>
                    <p className="text-xl font-bold italic group-hover:translate-x-1 transition-transform">
                      Dispatch team with {solution.fix.toLowerCase()} equipment.
                    </p>
                  </div>
                </div>
                <History size={40} className="opacity-10" />
              </div>
            </div>
          ) : (
            /* EMPTY STATE */
            <div className="h-full min-h-125 border-4 border-dashed border-slate-200 rounded-[60px] flex flex-col items-center justify-center text-center p-10 group hover:border-blue-200 transition-colors">
              <div className="bg-slate-100 p-8 rounded-full mb-6 group-hover:scale-110 transition-transform duration-500">
                <Search size={48} className="text-slate-300 group-hover:text-blue-400" />
              </div>
              <h3 className="text-xl font-black text-slate-400 uppercase tracking-widest italic">{message ? 'No Match' : 'Awaiting Symptoms'}</h3>
              <p className="text-slate-400 text-sm max-w-xs mt-2 font-medium">
                {message || 'Adjust the sensor readings on the left and click "Find Solution" to query the historical AI knowledge base.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PredictiveSolver;