import React, { useState } from 'react';
import { 
  Upload, FileText, AlertTriangle, Loader2, TrendingDown, Wrench, ListFilter, Search, CalendarClock, Activity, Printer, Droplets
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

function CSVUpload() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
      setResults(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/upload-csv', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error("AI Engine connection failed.");
      const data = await response.json();
      
      if (data.error) setError(data.error);
      else setResults(data);
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Failed to process audit. Check if the Python backend is active.");
    } finally {
      setLoading(false);
    }
  };

  // NEW: Print Handler
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    // Added print: classes to ensure the container expands fully for the PDF
    <div className="h-full p-8 bg-slate-50 flex flex-col gap-6 overflow-y-auto custom-scrollbar pb-20 print:bg-white print:p-0 print:h-auto print:overflow-visible print:block">
      
      {/* --- PRINT ONLY HEADER (Hidden on Screen, Visible on PDF) --- */}
      {results && (
        <div className="hidden print:block mb-8 border-b-2 border-slate-900 pb-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets size={24} className="text-blue-600" />
            <h1 className="text-2xl font-black tracking-tight">LeakSense<span className="text-blue-500">AI</span></h1>
          </div>
          <h2 className="text-lg font-bold text-slate-800">Historical Pipeline Audit Report</h2>
          <p className="text-xs text-slate-500 font-mono mt-1">Generated: {new Date().toLocaleString()}</p>
          <p className="text-xs text-slate-500 font-mono">Target File: {results.filename}</p>
        </div>
      )}

      {/* 1. UPLOAD INTERFACE */}
      {!results ? (
        <div className="bg-white p-16 rounded-[50px] shadow-sm border-2 border-dashed border-blue-200 text-center relative overflow-hidden group max-w-3xl mx-auto mt-10 w-full print:hidden">
          <Upload size={56} className="mx-auto text-blue-500 mb-6 group-hover:-translate-y-2 transition-transform duration-300" />
          <h2 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Neural Batch Audit</h2>
          <p className="text-slate-500 mb-10 font-medium max-w-md mx-auto">
            Upload historical logs to identify leaks, map sensor variances, and predict pipeline failure dates.
          </p>
          
          <div className="flex flex-col items-center gap-6">
            <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 px-10 py-4 rounded-2xl border border-slate-200 transition-all font-black text-xs uppercase tracking-widest text-slate-600">
              {file ? file.name : "Choose CSV File"}
              <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
            </label>
            
            <button 
              onClick={handleUpload} 
              disabled={!file || loading} 
              className="px-12 py-5 bg-blue-600 text-white rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 flex items-center gap-3 transition-all"
            >
              {loading ? <Loader2 className="animate-spin" size={20}/> : <Search size={20}/>}
              {loading ? "Running AI Audit..." : "Analyze Infrastructure"}
            </button>
          </div>
        </div>
      ) : (
        /* 2. THE COMPLETE AUDIT REPORT */
        <div className="space-y-8 animate-in fade-in zoom-in duration-500">
          
          {/* Action Bar - Hidden during print */}
          <div className="flex justify-between items-center print:hidden">
            <button 
              onClick={() => setResults(null)} 
              className="px-6 py-2 bg-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-600 hover:bg-slate-300 transition-all"
            >
              ← Back to Upload
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-slate-400">
                  <FileText size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">{results.filename}</span>
              </div>
              
              {/* NEW: Export PDF Button */}
              <button 
                onClick={handlePrintPDF}
                className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-xl flex items-center gap-2 transition-all shadow-md active:scale-95"
              >
                <Printer size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Export PDF</span>
              </button>
            </div>
          </div>

          {/* PREDICTIVE AI & FINANCIAL CARDS */}
          <div className="grid grid-cols-3 gap-6 print:grid-cols-3 print:break-inside-avoid">
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col justify-center print:border-slate-300">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Leaks Detected</p>
              <p className={`text-5xl font-black ${results.anomalies > 0 ? 'text-red-600' : 'text-slate-800'}`}>{results.anomalies}</p>
              <p className="text-xs font-bold text-slate-500 mt-2 italic">Out of {results.total_rows.toLocaleString()} entries</p>
            </div>
            
            {/* Predictive Maintenance Engine Output */}
            <div className={`p-8 rounded-[40px] shadow-sm flex flex-col justify-center text-white print:border print:border-slate-300 print:text-black ${
              results.predictive_ai.urgency === 'CRITICAL' ? 'bg-red-600 print:bg-white' : 
              results.predictive_ai.urgency === 'HIGH' ? 'bg-orange-500 print:bg-white' : 'bg-blue-600 print:bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-3 opacity-80 print:opacity-100">
                <CalendarClock size={16}/>
                <p className="text-[10px] font-black uppercase tracking-widest">Predicted Lifespan</p>
              </div>
              <p className={`text-xl font-black leading-tight mb-2 ${results.predictive_ai.urgency === 'CRITICAL' ? 'print:text-red-600' : 'print:text-slate-900'}`}>"{results.predictive_ai.rul}"</p>
              <p className="text-xs font-bold opacity-80 print:opacity-100 print:text-slate-600">Overall Health Score: {results.predictive_ai.health_score}%</p>
            </div>

            <div className="bg-red-50 p-8 rounded-[40px] border border-red-100 flex flex-col justify-center print:bg-white print:border-slate-300">
              <p className="text-[10px] font-black text-red-400 uppercase mb-3 tracking-widest">Revenue Loss</p>
              <div className="flex items-center gap-3 text-red-600">
                <TrendingDown size={32}/>
                <p className="text-4xl font-black">{results.financial.loss}</p>
              </div>
              <p className="text-xs font-bold text-red-500 mt-2">Wasted: {results.financial.water_wasted}</p>
            </div>
          </div>

          {/* 5-FACTOR SENSOR VARIANCE GRAPH */}
          <div className="bg-white p-8 rounded-[45px] shadow-sm border border-slate-100 print:border-slate-300 print:break-inside-avoid">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl print:bg-transparent print:p-0"><Activity size={20}/></div>
                <div>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight">Multi-Sensor Variance Plot</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">5-Factor Behavioral Analysis</p>
                </div>
             </div>
             
             <div className="w-full min-h-87.5">
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={results.chart_data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9"/>
                    <XAxis dataKey="entry" tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 'bold'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 'bold'}} axisLine={false} tickLine={false}/>
                    <Tooltip 
                      contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                      labelStyle={{ fontWeight: 'black', color: '#1e293b', marginBottom: '5px' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 'bold' }} />
                    <Line type="monotone" dataKey="Pressure" stroke="#3b82f6" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="Flow" stroke="#10b981" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="Acoustic" stroke="#f59e0b" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Vibration" stroke="#ef4444" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Temp" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* ROW-BY-ROW DETECTION LOG TABLE */}
          {/* Added print:max-h-none print:overflow-visible so the PDF captures all rows instead of clipping */}
          <div className="bg-white rounded-[45px] shadow-sm border border-slate-100 overflow-hidden print:border-slate-300">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between print:border-slate-300">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl print:bg-transparent print:p-0">
                    <ListFilter size={20}/>
                </div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Detection Log Details</h3>
              </div>
            </div>
            
            <div className="max-h-75 overflow-y-auto custom-scrollbar print:max-h-none print:overflow-visible">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm print:bg-slate-100">
                  <tr>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Entry ID</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Status</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pressure</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vibration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 print:divide-slate-200">
                  {results.logs.map((log) => (
                    <tr key={log.row} className={`group transition-all ${log.status === 'Leak Detected' ? 'bg-red-50/40 hover:bg-red-50 print:bg-white' : 'hover:bg-slate-50 print:bg-white'}`}>
                      <td className="px-10 py-4 text-xs font-black text-slate-400">#{(log.row).toString().padStart(3, '0')}</td>
                      <td className="px-10 py-4">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${log.status === 'Leak Detected' ? 'bg-red-500 animate-pulse print:animate-none' : 'bg-green-500'}`}></div>
                            <span className={`text-[10px] font-black uppercase tracking-tight ${log.status === 'Leak Detected' ? 'text-red-600' : 'text-green-600'}`}>
                                {log.status}
                            </span>
                        </div>
                      </td>
                      <td className="px-10 py-4 text-sm font-bold text-slate-700">{log.pressure} PSI</td>
                      <td className="px-10 py-4 text-sm font-bold text-slate-700">{log.vibration} Hz</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Print Footer */}
          <div className="hidden print:block text-center mt-8 pt-4 border-t border-slate-300 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            End of Report • LeakSense AI In-Situ Resource Utilization Planner • Generated by Team Arc
          </div>

        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-100 p-6 rounded-[30px] flex items-center gap-4 text-red-600 animate-bounce print:hidden">
          <AlertTriangle size={24}/>
          <p className="text-sm font-black uppercase tracking-tight">{error}</p>
        </div>
      )}
    </div>
  );
}

export default CSVUpload;