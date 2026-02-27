import React, { useState, useEffect } from 'react';
import { IndianRupee, Droplets, Leaf, TrendingUp, ShieldCheck } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

function FinancialROI() {
  const [roiData, setRoiData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchROI = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/roi");
        const data = await response.json();
        setRoiData(data);
      } catch (err) {
        console.error("Failed to fetch ROI data", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchROI();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-50">
        <p className="text-slate-400 font-black uppercase tracking-widest animate-pulse">Calculating Financial Impact...</p>
      </div>
    );
  }

  return (
    <div className="h-full p-8 bg-slate-50 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full space-y-8 pb-10">
        
        {/* HEADER */}
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Return on Investment</h2>
          <p className="text-slate-500 font-medium">Financial & environmental impact of deploying LeakSense AI.</p>
        </div>

        {/* TOP METRICS GRID */}
        <div className="grid grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100 flex flex-col items-center text-center">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl mb-4"><Droplets size={24}/></div>
            <p className="text-2xl font-black text-slate-800">{roiData?.water}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">Water Saved</p>
          </div>
          <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100 flex flex-col items-center text-center">
            <div className="p-3 bg-green-50 text-green-600 rounded-2xl mb-4"><IndianRupee size={24}/></div>
            <p className="text-2xl font-black text-slate-800">{roiData?.money}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">Revenue Recovered</p>
          </div>
          <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100 flex flex-col items-center text-center">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl mb-4"><Leaf size={24}/></div>
            <p className="text-2xl font-black text-slate-800">{roiData?.carbon}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">Carbon Reduced</p>
          </div>
          <div className="bg-slate-900 p-6 rounded-[30px] shadow-xl flex flex-col items-center text-center text-white relative overflow-hidden">
            <div className="p-3 bg-white/10 rounded-2xl mb-4"><TrendingUp size={24} className="text-blue-400"/></div>
            <p className="text-2xl font-black">{roiData?.efficiency_boost}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">Efficiency Boost</p>
          </div>
        </div>

        {/* COMPARISON GRAPH AREA */}
        <div className="bg-white p-10 rounded-[45px] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Financial Loss Comparison</h3>
              <p className="text-xs font-bold text-slate-400 mt-1">Monthly maintenance and resource loss (in Rupees)</p>
            </div>
            <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-full flex items-center gap-2">
              <ShieldCheck size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest">AI Savings Verified</span>
            </div>
          </div>

          {/* THE CHART (Fixed height prevents rendering warnings) */}
          <div className="w-full min-h-100">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={roiData?.chart_data}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }}
                  tickFormatter={(value) => `₹${value / 1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, '']}
                />
                <Legend 
                  iconType="circle" 
                  wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}
                />
                <Bar 
                  dataKey="without_ai" 
                  name="Loss Without AI" 
                  fill="#ef4444" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                />
                <Bar 
                  dataKey="with_ai" 
                  name="Loss With LeakSense AI" 
                  fill="#10b981" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-8 bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center justify-between">
             <p className="text-sm font-bold text-slate-600">
                By proactively identifying micro-leaks and prescribing exact maintenance strategies, the AI engine consistently reduces infrastructure loss by over <span className="text-emerald-600 font-black">75%</span> by month six.
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default FinancialROI;