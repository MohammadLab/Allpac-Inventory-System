
import React, { useState } from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCloudConnected: boolean;
  onOpenCloudSettings: () => void;
  onTriggerReset: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, isCloudConnected, onOpenCloudSettings, onTriggerReset }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'inventory', label: 'Inventory', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { id: 'rolls', label: 'PET Film Rolls', icon: 'M8 7v10M12 7v10M16 7v10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'orders', label: 'Work Orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    { id: 'history', label: 'Activity Log', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'catalog', label: 'Catalog', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      <aside className={`fixed inset-y-0 left-0 w-64 bg-slate-900 text-white flex flex-col shadow-xl z-40 transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold">A</div>
            <h1 className="text-xl font-bold tracking-tight">ALLPAC</h1>
          </div>
        </div>
        
        <div className="px-6 py-3 border-b border-slate-800 flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isCloudConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            {isCloudConnected ? 'Cloud Sync Active' : 'Offline'}
          </span>
        </div>
        
        <nav className="flex-1 mt-4 px-3 overflow-y-auto">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800 space-y-2">
          <button onClick={onOpenCloudSettings} className="w-full flex items-center gap-3 p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-left">
            <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-xs text-white">OM</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Ops Manager</p>
              <p className="text-[10px] text-slate-400 tracking-tighter uppercase font-bold">Admin Panel</p>
            </div>
          </button>
          
          <button 
            onClick={onTriggerReset}
            className="w-full flex items-center justify-center gap-2 p-2 bg-rose-950/30 text-rose-500 rounded-lg hover:bg-rose-900/40 transition-colors text-xs font-bold uppercase tracking-widest border border-rose-900/50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            Clear Sync Data
          </button>
        </div>
      </aside>

      <main className="flex-1 relative flex flex-col bg-slate-50 overflow-hidden min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <h2 className="text-lg font-black text-slate-800 capitalize tracking-tight">{activeTab.replace('-', ' ')}</h2>
          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase tracking-widest whitespace-nowrap overflow-hidden">Allpac Industrial v2.1</span>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
