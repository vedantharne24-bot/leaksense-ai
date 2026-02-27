import React, { useState } from 'react';
import { Activity, Droplets, LineChart, FileSpreadsheet, Database } from 'lucide-react';
import DigitalTwin from './DigitalTwin';

function Dashboard() {
  // This helps us remember which tab is currently selected (starting with Tab 1)
  const [activeTab, setActiveTab] = useState('twin');

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      
      {/* SIDEBAR */}
      <div className="w-64 bg-white shadow-lg border-r border-blue-100 flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <Droplets className="text-blue-500 w-8 h-8" />
          <h1 className="text-xl font-bold text-blue-900">LeakSense AI</h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab('twin')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'twin' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Activity className="w-5 h-5" /> Digital Twin
          </button>
          
          <button 
            onClick={() => setActiveTab('forecast')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'forecast' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <LineChart className="w-5 h-5" /> AI Forecast
          </button>

          <button 
            onClick={() => setActiveTab('roi')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'roi' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Activity className="w-5 h-5" /> Financial ROI
          </button>

          <button 
            onClick={() => setActiveTab('csv')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'csv' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <FileSpreadsheet className="w-5 h-5" /> CSV Analysis
          </button>

          <button 
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'logs' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Database className="w-5 h-5" /> History Logs
          </button>
        </nav>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 p-8 overflow-y-auto">
       {activeTab === 'twin' && <DigitalTwin />}
        {activeTab === 'forecast' && <div className="text-2xl font-bold text-blue-800">Tab 2: AI Graphs will go here!</div>}
        {activeTab === 'roi' && <div className="text-2xl font-bold text-blue-800">Tab 3: ROI Calculator will go here!</div>}
        {activeTab === 'csv' && <div className="text-2xl font-bold text-blue-800">Tab 4: CSV Upload will go here!</div>}
        {activeTab === 'logs' && <div className="text-2xl font-bold text-blue-800">Tab 5: Database Logs will go here!</div>}
      </div>

    </div>
  );
}

export default Dashboard;