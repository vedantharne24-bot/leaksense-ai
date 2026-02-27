import React, { useState, useEffect } from 'react';
import { Heart, Calendar, Brain, Wrench, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

function AIForecast() {
  const [selectedCity, setSelectedCity] = useState('Nagpur');
  const [forecast, setForecast] = useState(null);
  const cities = ['Amravati', 'Pune', 'Mumbai', 'Nagpur'];

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/forecast/${selectedCity}`);
        const data = await response.json();
        setForecast(data);
      } catch (err) {
        console.error("Forecast fetch failed:", err);
      }
    };
    fetchForecast();
  }, [selectedCity]); // Re-fetches when you change the city button

  if (!forecast) return <div className="p-10 text-slate-400 font-black uppercase tracking-widest animate-pulse">Neural Engine Syncing...</div>;

  return (
    <div className="h-full p-8 bg-slate-50 overflow-y-auto custom-scrollbar pb-20">
      {/* CITY SELECTOR AREA */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight mb-4">How is {selectedCity} doing?</h2>
          <div className="flex gap-3">
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  selectedCity === city ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
        <div className={`px-8 py-4 rounded-3xl font-black uppercase text-xs tracking-widest ${
          forecast.status_text === 'Healthy' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600 animate-pulse'
        }`}>
          {forecast.status_text}
        </div>
      </div>

      {/* TOP METRICS ROW */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Pipe Health Card */}
        <div className="bg-white p-10 rounded-[45px] shadow-sm border border-slate-100 flex flex-col items-center justify-center relative overflow-hidden">
          <Heart size={32} className="text-slate-300 mb-4" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Pipe Health</p>
          <p className="text-6xl font-black text-slate-800">{forecast.health_score}%</p>
          <div className="w-full h-2 bg-slate-100 rounded-full mt-8 overflow-hidden">
            <div className="h-full bg-orange-500 transition-all duration-1000" style={{ width: `${forecast.health_score}%` }}></div>
          </div>
        </div>

        {/* Life Remaining Card (FIXED) */}
        <div className="bg-white p-10 rounded-[45px] shadow-sm border border-slate-100 flex flex-col items-center justify-center">
          <Calendar size={32} className="text-blue-500 mb-4" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Life Remaining</p>
          <p className="text-5xl font-black text-slate-800">{forecast.rul_years}</p>
          <p className="text-[10px] font-bold text-slate-400 mt-4 italic">Estimated time before major maintenance.</p>
        </div>
      </div>

      {/* INSIGHTS ROW */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-blue-600 p-10 rounded-[45px] text-white relative overflow-hidden">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-4">Why is this happening?</p>
          <p className="text-2xl font-bold leading-tight relative z-10 italic">"{forecast.simple_insight.why}"</p>
          <Brain size={150} className="absolute -right-10 -bottom-10 opacity-10" />
        </div>

        <div className="bg-white p-10 rounded-[45px] border-2 border-dashed border-blue-100 flex flex-col justify-center">
          <div className="flex items-center gap-3 text-blue-600 mb-4">
            <Wrench size={20} />
            <p className="text-[10px] font-black uppercase tracking-[0.2em]">What should we do?</p>
          </div>
          <p className="text-2xl font-black text-slate-800 mb-4 italic">"{forecast.simple_insight.todo}"</p>
          <p className="text-[9px] font-black text-blue-400 uppercase">AI Prediction Verified</p>
        </div>
      </div>

      {/* RECENT HEALTH TREND CHART */}
      <div className="bg-white p-10 rounded-[45px] shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-8">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Recent Health Trend</p>
           <TrendingUp size={20} className="text-slate-300" />
        </div>
        <div className="h-62.5 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecast.trend_data}>
              <XAxis dataKey="day" hide />
              <YAxis domain={[0, 100]} hide />
              <Tooltip 
                contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
              />
              <Line 
                type="monotone" 
                dataKey="health" 
                stroke="#3b82f6" 
                strokeWidth={6} 
                dot={{ r: 6, fill: '#3b82f6', strokeWidth: 4, stroke: '#fff' }} 
                activeDot={{ r: 10 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default AIForecast;