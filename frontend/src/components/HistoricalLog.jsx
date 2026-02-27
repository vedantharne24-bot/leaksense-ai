import React, { useState, useEffect } from 'react';
import { History, Search, CheckCircle, ShieldAlert, Calendar, MapPin, Activity } from 'lucide-react';

function HistoricalLog() {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/history');
        const data = await res.json();
        setLogs(data);
      } catch (err) {
        console.error("Failed to fetch history logs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  // Filter logs based on the search bar input
  const filteredLogs = logs.filter(log => 
    log.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.node.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full p-8 bg-slate-50 flex flex-col gap-6 overflow-y-auto custom-scrollbar pb-20">
      <div className="max-w-6xl mx-auto w-full space-y-8">
        
        {/* HEADER & SEARCH */}
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Incident Audit Trail</h2>
            <p className="text-slate-500 font-medium mt-1">Immutable ledger of all past AI-detected anomalies and their resolutions.</p>
          </div>
          
          <div className="relative w-72">
            <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search city, node, or ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm"
            />
          </div>
        </div>

        {/* LOG TABLE */}
        <div className="bg-white rounded-[45px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl"><History size={20}/></div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Historical Ledger</h3>
            </div>
            <span className="px-4 py-1.5 bg-slate-200 rounded-full text-[10px] font-black text-slate-600 uppercase tracking-widest">
              {filteredLogs.length} Records Found
            </span>
          </div>

          {loading ? (
            <div className="p-20 text-center text-slate-400 font-black uppercase tracking-widest animate-pulse">
              Retrieving Archives...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Incident Details</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Diagnostics</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Resolution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors group">
                      {/* Column 1: ID and Date */}
                      <td className="px-8 py-6">
                        <p className="text-sm font-black text-slate-800">{log.id}</p>
                        <div className="flex items-center gap-1 text-slate-400 mt-1">
                          <Calendar size={12} />
                          <span className="text-[10px] font-bold">{log.date}</span>
                        </div>
                      </td>
                      
                      {/* Column 2: Location */}
                      <td className="px-8 py-6">
                        <p className="text-sm font-bold text-slate-800 flex items-center gap-1"><MapPin size={14} className="text-blue-500"/>{log.city}</p>
                        <p className="text-[10px] font-black text-slate-400 mt-1 tracking-widest">NODE: {log.node}</p>
                      </td>

                      {/* Column 3: Diagnostics & Variance */}
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                            log.severity === 'Critical' ? 'bg-red-100 text-red-600' : 
                            log.severity === 'High' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                          }`}>
                            {log.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black">
                          <span className="text-red-500 bg-red-50 px-1.5 rounded border border-red-100">P: {log.p_drop}</span>
                          <span className="text-orange-500 bg-orange-50 px-1.5 rounded border border-orange-100">F: {log.f_spike}</span>
                        </div>
                      </td>

                      {/* Column 4: Fix */}
                      <td className="px-8 py-6">
                        <p className="text-xs font-bold text-slate-700 mb-1">{log.fix}</p>
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle size={12} />
                          <span className="text-[10px] font-black uppercase tracking-widest">{log.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && (
                     <tr>
                       <td colSpan="4" className="text-center py-10 text-slate-400 font-bold italic">No matching incidents found.</td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HistoricalLog;