import React from 'react';
import { TabType, Dataset, AppNotification } from '../types';
import { 
  Code2, 
  Bot, 
  Bell, 
  Database, 
  BarChart3, 
  TrendingUp, 
  BrainCircuit, 
  FileSpreadsheet, 
  Settings, 
  Home, 
  ChevronDown,
  ShieldCheck,
  BookOpen,
  Upload,
  Terminal
} from 'lucide-react';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  datasets: Dataset[];
  activeDatasetId: string;
  onSelectDataset: (id: string) => void;
  onToggleAiDrawer: () => void;
  isAiDrawerOpen: boolean;
  notifications: AppNotification[];
  onToggleNotifications: () => void;
  isNotificationOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  datasets = [],
  activeDatasetId,
  onSelectDataset,
  onToggleAiDrawer,
  isAiDrawerOpen = false,
  notifications = [],
  onToggleNotifications,
  isNotificationOpen = false,
}) => {
  const activeDataset = (datasets || []).find((d) => d.id === activeDatasetId) || datasets?.[0];
  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  const primaryNavItems: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Overview', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'data-hub', label: '01. Data Hub (dplyr)', icon: <Database className="w-3.5 h-3.5" /> },
    { id: 'eda', label: '02. EDA & Stats', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'forecasting', label: '03. Forecast (Holt-Winters)', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'insights', label: 'AI Insights', icon: <BrainCircuit className="w-3.5 h-3.5" /> },
    { id: 'results', label: 'Decision Dossier', icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
    { id: 'about', label: 'R Architecture & Code', icon: <Terminal className="w-3.5 h-3.5 text-[#187594]" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  const getScoreBadgeClass = (score: number) => {
    if (score >= 90) return 'bg-emerald-500/15 text-emerald-700 border-emerald-300';
    if (score >= 75) return 'bg-sky-500/15 text-sky-700 border-sky-300';
    if (score >= 60) return 'bg-amber-500/15 text-amber-700 border-amber-300';
    return 'bg-rose-500/15 text-rose-700 border-rose-300';
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Top Tier: Brand, Global Context & Utility Actions */}
        <div className="flex items-center justify-between h-14 gap-2 sm:gap-4 border-b border-slate-100">
          
          {/* Brand Identity */}
          <div 
            id="nav-logo"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#187594] text-white flex items-center justify-center shadow-xs group-hover:bg-[#135e77] transition-colors">
              <Code2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 font-display">InsightHub AI</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-sky-100 text-[#187594] hidden sm:inline-block">R Shiny DSS</span>
            </div>
          </div>

          {/* Active Dataset Selector Dropdown or Upload CTA */}
          <div className="flex items-center gap-2">
            {activeDataset ? (
              <div className="relative flex items-center">
                <div className="relative">
                  <select
                    id="dataset-selector"
                    value={activeDatasetId}
                    onChange={(e) => onSelectDataset(e.target.value)}
                    className="appearance-none bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold pl-7 pr-7 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#187594] cursor-pointer max-w-[130px] sm:max-w-[200px] truncate"
                    title={activeDataset.name}
                  >
                    {datasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <Database className="w-3 h-3 text-slate-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Quality Score Badge */}
                <div 
                  className={`hidden sm:flex items-center gap-1 ml-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold border ${getScoreBadgeClass(activeDataset.qualityReport.score)}`}
                  title={`Data Hygiene Quality Score: ${activeDataset.qualityReport.score}/100 (Grade ${activeDataset.qualityReport.grade})`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{activeDataset.qualityReport.score}%</span>
                </div>
              </div>
            ) : (
              <button
                id="btn-nav-upload-cta"
                onClick={() => setActiveTab('data-hub')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-[#187594] border border-sky-200 hover:bg-sky-100 text-xs font-semibold transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[#187594]" />
                <span className="hidden sm:inline">Upload Dataset</span>
                <span className="sm:hidden">Upload</span>
              </button>
            )}
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            
            {/* Notification Toggle */}
            <button
              id="btn-notifications-toggle"
              onClick={onToggleNotifications}
              className="relative p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
              title="System Notifications Stream"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>

            {/* Ask AI Assistant Drawer Button */}
            <button
              id="btn-toggle-ai-drawer"
              onClick={onToggleAiDrawer}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs ${
                isAiDrawerOpen
                  ? 'bg-slate-900 text-white shadow-inner'
                  : 'bg-[#187594] text-white hover:bg-[#135e77]'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-sky-200" />
              <span className="hidden sm:inline">Ask AI Assistant</span>
              <span className="sm:hidden">AI</span>
            </button>
          </div>
        </div>

        {/* Bottom Tier: Responsive Horizontal Tab Navigation */}
        <nav className="flex items-center gap-1 overflow-x-auto py-2 no-scrollbar">
          {primaryNavItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#187594] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

      </div>
    </header>
  );
};
