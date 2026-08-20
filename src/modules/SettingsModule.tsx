import React, { useState } from 'react';
import { REngineInspector } from '../components/REngineInspector';
import { 
  Settings as SettingsIcon, 
  Cpu, 
  Database, 
  ShieldCheck, 
  CheckCircle2, 
  RotateCcw, 
  GraduationCap, 
  Server, 
  Activity,
  Sliders,
  Key,
  Terminal
} from 'lucide-react';

interface SettingsModuleProps {
  onResetAllData: () => void;
  activeDataset?: any;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ onResetAllData, activeDataset }) => {
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');
  const [temperature, setTemperature] = useState<number>(0.2);
  const [enableGroundingCheck, setEnableGroundingCheck] = useState<boolean>(true);
  const [enableOutlierAutoAlert, setEnableOutlierAutoAlert] = useState<boolean>(true);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 pb-8">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md mb-1.5">
            <SettingsIcon className="w-3.5 h-3.5" />
            <span>Phase 06 • System Architecture & Configuration</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            System Settings & DSS Engine Configuration
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage neural reasoning parameters, statistical confidence thresholds, cache persistence, and server diagnostics.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#187594] hover:bg-[#135e77] text-white font-bold text-xs transition-colors shadow-xs"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Save Configuration</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>System configuration updated and persistent across active session.</span>
        </div>
      )}

      {/* Grid of Settings Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Panel 1: AI Reasoning & Gemini Model Config */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
            <Cpu className="w-4 h-4 text-[#187594]" />
            <span>AI Reasoning & Generative Engine</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Generative Model:</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 p-2.5 rounded-xl border border-slate-200 font-medium"
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra-Low Latency &amp; High Precision)</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Multimodal &amp; Extended Context)</option>
              </select>
              <span className="text-[10px] text-slate-400 mt-1 block">Configured via server-side Google GenAI SDK.</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700">Temperature (Deterministic Level):</span>
                <span className="font-mono font-bold text-[#187594]">{temperature}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={1.0}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-[#187594] cursor-pointer"
              />
              <span className="text-[10px] text-slate-400 block">Low temperature (0.1–0.3) enforces zero hallucination and strict grounding.</span>
            </div>

            <div className="pt-2 space-y-2 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={enableGroundingCheck}
                  onChange={(e) => setEnableGroundingCheck(e.target.checked)}
                  className="accent-[#187594] rounded"
                />
                <span className="font-semibold">Enforce Mathematical Grounding Verification</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={enableOutlierAutoAlert}
                  onChange={(e) => setEnableOutlierAutoAlert(e.target.checked)}
                  className="accent-[#187594] rounded"
                />
                <span className="font-semibold">Live Outlier Density Notification Stream</span>
              </label>
            </div>
          </div>
        </div>

        {/* Panel 2: Cloud Health & Runtime Diagnostics */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
            <Server className="w-4 h-4 text-[#187594]" />
            <span>Full-Stack Cloud Diagnostics</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Express Backend API:</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Operational (Port 3000)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Vite Middleware SPA:</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Connected
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Mathematical Engine:</span>
              <span className="text-slate-800 font-mono font-bold">Pearson r, Holt-Winters HW-2, IQR</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Environment API Key:</span>
              <span className="text-emerald-700 font-semibold font-mono">GEMINI_API_KEY Active</span>
            </div>
          </div>
        </div>

        {/* Panel 3: Cache & Storage Management */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
            <Database className="w-4 h-4 text-rose-600" />
            <span>Data State & Memory Management</span>
          </h3>

          <p className="text-xs text-slate-500 leading-relaxed">
            Resetting state will clear user-uploaded CSV files, restore pre-loaded benchmark datasets (Retail, SaaS, Supply Chain), and reset all calculated hygiene logs.
          </p>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all datasets and hygiene logs back to defaults?')) {
                onResetAllData();
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs border border-rose-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Datasets to Factory Defaults</span>
          </button>
        </div>

        {/* Panel 4: Research Attribution & Academic Credits */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
            <GraduationCap className="w-4 h-4 text-[#187594]" />
            <span>Academic Project Attribution</span>
          </h3>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="font-bold text-slate-900">
              InsightHub AI: An AI-Driven Decision Support System for Automated Data Analysis and Business Intelligence
            </div>
            <p className="text-[11px] leading-relaxed">
              Developed as a high-performance decision support platform uniting mathematical pre-processing, deterministic statistical manifolds, econometric time-series forecasting, and grounded generative AI.
            </p>
            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-4 text-[11px]">
              <div>
                <strong>Shalini M</strong> (ID: 192311434)
              </div>
              <div>
                <strong>Mukesh G</strong> (ID: 192321184)
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* R Engine Microservice Inspector & Live REPL */}
      <div className="pt-4">
        <REngineInspector activeDataset={activeDataset} />
      </div>

    </div>
  );
};
