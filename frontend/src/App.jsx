import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Map, 
  BrainCircuit, 
  IndianRupee, 
  FileText, 
  Wrench, 
  History, 
  Droplets,
  Settings,
  ChevronLeft,
  Menu,
  ShieldCheck,
  User
} from 'lucide-react';

// --- MODULE IMPORTS ---
import DigitalTwin from './components/DigitalTwin';
import AIForecast from './components/AIForecast';
import FinancialROI from './components/FinancialROI';
import CSVUpload from './components/CSVUpload';
import PredictiveSolver from './components/PredictiveSolver';
import HistoricalLog from './components/HistoricalLog';

function App() {
  const [activeTab, setActiveTab] = useState('twin');
  const [role, setRole] = useState('Admin'); // RBAC State
  const [isCollapsed, setIsCollapsed] = useState(false); // Sidebar Toggle State

  // Sidebar Menu Items
  const menuItems = [
    { id: 'twin', name: 'Digital Twin', icon: <Map size={22} /> },
    { id: 'solver', name: 'Predictive Solver', icon: <Wrench size={22} /> },
    { id: 'forecast', name: 'AI Forecast', icon: <BrainCircuit size={22} /> },
    { id: 'upload', name: 'CSV Audit', icon: <FileText size={22} /> },
    { id: 'roi', name: 'Financial ROI', icon: <IndianRupee size={22} /> },
    { id: 'history', name: 'Historical Log', icon: <History size={22} /> }
  ];

  return (
    <div className="flex h-screen w-full bg-slate-100 font-sans overflow-hidden">
      
      {/* --- SIDEBAR NAVIGATION --- */}
      <motion.div 
        animate={{ width: isCollapsed ? 80 : 280 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-slate-900 text-white flex flex-col shadow-2xl z-50 relative"
      >
        
        {/* Logo Section */}
        <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20 shrink-0">
            <Droplets size={24} className="text-white" />
          </div>
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="overflow-hidden whitespace-nowrap"
            >
              <h1 className="text-xl font-black tracking-tight leading-none">LeakSense<span className="text-blue-500">AI</span></h1>
              <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">ISRU Planner</p>
            </motion.div>
          )}
        </div>

        {/* Toggle Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="mx-auto mb-4 p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400"
        >
          {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>

        <div className="px-4 mb-6">
          <div className="h-px w-full bg-slate-800 opacity-50"></div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={isCollapsed ? item.name : ""}
                className={`w-full flex items-center transition-all duration-200 ${
                  isCollapsed ? 'justify-center px-0 py-4' : 'px-4 py-3.5'
                } rounded-2xl group relative ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className={`${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'} shrink-0`}>
                  {item.icon}
                </div>
                {!isCollapsed && (
                  <span className="ml-4 text-sm font-bold tracking-wide overflow-hidden whitespace-nowrap">
                    {item.name}
                  </span>
                )}
                
                {/* Active Indicator Bar (Collapsed View) */}
                {isActive && isCollapsed && (
                  <motion.div 
                    layoutId="activeBar"
                    className="absolute left-0 w-1 h-8 bg-blue-400 rounded-r-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Role Control & User Footer */}
        <div className="p-4 mt-auto border-t border-slate-800 bg-slate-900/50">
          <div className={`bg-slate-800 rounded-2xl p-3 flex flex-col gap-3 transition-all ${isCollapsed ? 'items-center' : ''}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-black text-xs text-white border-2 ${role === 'Admin' ? 'bg-blue-600 border-blue-400' : 'bg-slate-600 border-slate-500'}`}>
                {role === 'Admin' ? <ShieldCheck size={18}/> : <User size={18}/>}
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden whitespace-nowrap">
                  <p className="text-xs font-bold text-slate-200">{role} Mode</p>
                  <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest leading-none">System Secure</p>
                </div>
              )}
            </div>
            
            {!isCollapsed && (
              <button 
                onClick={() => setRole(role === 'Admin' ? 'Operator' : 'Admin')}
                className="w-full py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-300 transition-colors border border-slate-600"
              >
                Switch to {role === 'Admin' ? 'Operator' : 'Admin'}
              </button>
            )}
          </div>
          
          {!isCollapsed && (
            <div className="mt-4 flex justify-center">
               <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">LeakSense Architecture v3.2</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* --- MAIN CONTENT VIEWPORT --- */}
      <div className="flex-1 relative bg-slate-50 overflow-hidden">
        {/* Animated Viewport Transitions */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + role}
            initial={{ opacity: 0, x: 5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            {activeTab === 'twin' && <DigitalTwin role={role} />}
            {activeTab === 'solver' && <PredictiveSolver />}
            {activeTab === 'forecast' && <AIForecast />}
            {activeTab === 'upload' && <CSVUpload />}
            {activeTab === 'roi' && <FinancialROI />}
            {activeTab === 'history' && <HistoricalLog />}
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}

export default App;