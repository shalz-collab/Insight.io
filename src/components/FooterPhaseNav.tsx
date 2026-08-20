import React from 'react';
import { TabType } from '../types';
import { 
  Database, 
  BarChart3, 
  TrendingUp, 
  BrainCircuit, 
  FileSpreadsheet, 
  ChevronRight, 
  ChevronLeft,
  CheckCircle2,
  GraduationCap
} from 'lucide-react';

interface FooterPhaseNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  datasetName: string;
}

const PHASES: { id: TabType; step: number; title: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'data-hub', step: 1, title: 'Data Hygiene & Cleaning', subtitle: 'Data Hygiene', icon: <Database className="w-3.5 h-3.5" /> },
  { id: 'eda', step: 2, title: 'Exploratory EDA', subtitle: 'Exploratory EDA', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { id: 'forecasting', step: 3, title: 'Forecasting & What-If', subtitle: 'Forecasting', icon: <TrendingUp className="w-3.5 h-3.5" /> },
  { id: 'insights', step: 4, title: 'AI Strategic Insights', subtitle: 'AI Insights', icon: <BrainCircuit className="w-3.5 h-3.5" /> },
  { id: 'results', step: 5, title: 'Results & Export Center', subtitle: 'Executive Results', icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
];

export const FooterPhaseNav: React.FC<FooterPhaseNavProps> = ({
  activeTab,
  setActiveTab,
  datasetName,
}) => {
  const currentPhaseIndex = PHASES.findIndex((p) => p.id === activeTab);
  const isPhaseTab = currentPhaseIndex !== -1;

  const handlePrev = () => {
    if (currentPhaseIndex > 0) {
      setActiveTab(PHASES[currentPhaseIndex - 1].id);
    } else if (currentPhaseIndex === 0) {
      setActiveTab('home');
    }
  };

  const handleNext = () => {
    if (currentPhaseIndex < PHASES.length - 1 && currentPhaseIndex !== -1) {
      setActiveTab(PHASES[currentPhaseIndex + 1].id);
    } else if (activeTab === 'home') {
      setActiveTab('data-hub');
    }
  };

  return (
    <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800 py-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Pipeline Phase Step Bar (Clean Grid - ZERO Horizontal Scrollbars) */}
        <div className="bg-slate-800/90 rounded-2xl p-4 sm:p-5 border border-slate-700/60 shadow-lg space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/60 pb-3">
            
            {/* Phase info text */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#187594] text-white flex items-center justify-center font-bold text-xs shrink-0">
                {isPhaseTab ? `0${PHASES[currentPhaseIndex].step}` : 'DSS'}
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#38bdf8]">
                  5-Stage Analysis Pipeline
                </div>
                <div className="text-xs sm:text-sm font-medium text-white truncate max-w-xs sm:max-w-md">
                  Active Focus: {isPhaseTab ? PHASES[currentPhaseIndex].title : 'System Overview'} • <span className="text-slate-400 font-normal">{datasetName || 'No Dataset Loaded'}</span>
                </div>
              </div>
            </div>

            {/* Prev / Next controls */}
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                id="btn-footer-prev-phase"
                onClick={handlePrev}
                disabled={activeTab === 'home'}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed border border-slate-600 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <button
                id="btn-footer-next-phase"
                onClick={handleNext}
                disabled={activeTab === 'results'}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#187594] text-white hover:bg-[#135e77] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-xs"
              >
                <span>Next Phase</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Stepper Grid (Responsive 5-column or wrapped grid without horizontal scrolling) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {PHASES.map((phase, idx) => {
              const isActive = activeTab === phase.id;
              const isCompleted = currentPhaseIndex > idx;
              return (
                <button
                  key={phase.id}
                  id={`footer-phase-step-${phase.step}`}
                  onClick={() => setActiveTab(phase.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                    isActive
                      ? 'bg-[#187594] text-white shadow-md ring-2 ring-[#38bdf8]/40 font-bold'
                      : isCompleted
                      ? 'bg-slate-700/60 text-slate-200 hover:bg-slate-700 border border-slate-600/40'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700/50 hover:text-slate-200 border border-slate-700/40'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      isActive ? 'bg-white text-[#187594] font-bold' : isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : phase.step}
                    </span>
                    <span className="truncate">{phase.subtitle}</span>
                  </div>
                </button>
              );
            })}
          </div>

        </div>

        {/* Academic Project Footnote & Team Attribution */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#38bdf8]" />
            <span>
              InsightHub AI DSS • Academic Research Project • Decision Support System
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 text-[11px] text-slate-400 flex-wrap justify-center">
            <span>Team: <strong>Shalini M</strong> (192311434) & <strong>Mukesh G</strong> (192321184)</span>
            <span>•</span>
            <span>Deterministic Math + Grounded AI</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
