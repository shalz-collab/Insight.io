import React, { useState, useEffect } from 'react';
import { TabType, Dataset, REngineStatus } from '../types';
import { 
  ArrowRight, 
  Database, 
  BarChart3, 
  TrendingUp, 
  BrainCircuit, 
  ShieldCheck, 
  GraduationCap, 
  Cpu, 
  Activity, 
  Layers, 
  Upload,
  CheckCircle2,
  FileSpreadsheet,
  Terminal,
  Code2,
  Award,
  Check,
  Copy,
  Sparkles,
  Server,
  Zap
} from 'lucide-react';
import { checkREngineStatus } from '../services/rEngineApi';

interface HomeModuleProps {
  setActiveTab: (tab: TabType) => void;
  activeDataset?: Dataset;
}

export const HomeModule: React.FC<HomeModuleProps> = ({
  setActiveTab,
  activeDataset,
}) => {
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [rStatus, setRStatus] = useState<REngineStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);

  useEffect(() => {
    let isMounted = true;
    checkREngineStatus()
      .then((status) => {
        if (isMounted) {
          setRStatus(status);
          setIsLoadingStatus(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoadingStatus(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const rInstallCommand = `install.packages(c("shiny", "bslib", "dplyr", "tidyr", "ggplot2", "plotly", "forecast", "caret", "corrplot", "DT", "rmarkdown"))`;

  const handleCopyInstall = () => {
    navigator.clipboard.writeText(rInstallCommand);
    setCopiedInstall(true);
    setTimeout(() => setCopiedInstall(false), 2500);
  };

  const objectives = [
    { num: '1', title: 'Automated Hygiene', desc: 'Server-side data deduplication, Tukey 1.5×IQR outlier capping, and missing value imputation via R (dplyr, tidyr).' },
    { num: '2', title: 'Interactive Visualization', desc: 'Instant correlation heatmaps, regression scatter lines, and dynamic distribution density curves.' },
    { num: '3', title: 'Statistical Explainability', desc: 'Mathematical p-values and confidence metrics translated into clear, actionable executive takeaways.' },
    { num: '4', title: 'Econometric Forecasting', desc: 'Holt-Winters double exponential smoothing with 80% and 95% uncertainty bounds for forward projections.' },
    { num: '5', title: 'Multi-Domain Scale', desc: 'Seamlessly analyze complex enterprise datasets across Sales, HR, Finance, Operations, and Healthcare.' },
    { num: '6', title: 'No-Code Simplicity', desc: 'Deliver full-spectrum econometric analysis through an intuitive, interactive Decision Support interface.' },
  ];

  const systemWorkflow = [
    { step: '01', title: 'Data Ingestion', desc: 'Ingest raw CSV, JSON, or tabular enterprise data into structured matrix format' },
    { step: '02', title: 'R Hygiene Engine', desc: 'Deduplicate records, impute missing cells, and clamp extreme outliers via R dplyr' },
    { step: '03', title: 'Statistical EDA', desc: 'Compute Pearson correlation matrices, covariance, and bivariate OLS regressions' },
    { step: '04', title: 'Predictive Modeling', desc: 'Execute Holt-Winters time-series modeling with 80% and 95% confidence intervals' },
    { step: '05', title: 'AI Strategic Synthesis', desc: 'Synthesize statistical metrics into grounded SWOT and executive decision actions' },
    { step: '06', title: 'Executive Dossier', desc: 'Export interactive dashboards, data tables, and comprehensive PDF/HTML reports' },
  ];

  return (
    <div className="space-y-10 pb-10">
      
      {/* 1. Hero Banner */}
      <section 
        id="hero-banner"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-[#0f4d62] to-[#187594] text-white shadow-xl px-6 py-10 sm:px-12 sm:py-12 border border-white/10"
      >
        {/* Ambient shapes */}
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-80 h-80 bg-[#187594]/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wide text-sky-100">
            <Cpu className="w-4 h-4 text-sky-300" />
            <span>AI-DRIVEN DECISION SUPPORT SYSTEM • R STATISTICAL COMPUTATION ENGINE</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight font-display">
            InsightHub AI
          </h1>

          <p className="text-base sm:text-lg font-medium text-sky-100 max-w-2xl mx-auto">
            Automated Data Analysis, Econometric Forecasting, and Business Intelligence Powered by Server-Side R Computation
          </p>

          {/* Academic Attribution Badge */}
          <div className="py-2 px-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-xs text-sky-100">
            <div>
              <span className="text-sky-300 font-semibold">Authors: </span>
              <strong>M Shalini</strong> (192311434) & <strong>Mukesh G</strong> (192321184)
            </div>
            <div>
              <span className="text-sky-300 font-semibold">Guide: </span>
              <strong>Kumerasen G</strong>
            </div>
            <div className="text-sky-200">
              SIMATS Engineering • Saveetha Institute
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              id="btn-hero-upload-data"
              onClick={() => setActiveTab('data-hub')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#187594] font-bold text-xs sm:text-sm hover:bg-sky-50 transition-all shadow-md active:scale-98"
            >
              <Upload className="w-4 h-4 text-[#187594]" />
              <span>Ingest Dataset (CSV / JSON)</span>
            </button>
            
            <button
              id="btn-hero-eda"
              onClick={() => setActiveTab('eda')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 text-white font-semibold text-xs sm:text-sm hover:bg-white/20 border border-white/25 transition-all shadow-xs"
            >
              <BarChart3 className="w-4 h-4 text-sky-300" />
              <span>Statistical EDA & Regressions</span>
            </button>

            <button
              id="btn-hero-r-architecture"
              onClick={() => setActiveTab('about')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900/60 text-sky-200 font-semibold text-xs sm:text-sm hover:bg-slate-900/80 border border-sky-400/30 transition-all shadow-xs"
            >
              <Terminal className="w-4 h-4 text-sky-300" />
              <span>R Engine Architecture</span>
            </button>
          </div>

          {/* Active Dataset Status */}
          <div className="pt-2 flex items-center justify-center text-xs text-sky-200">
            {activeDataset ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Active Dataset: <strong className="text-white">{activeDataset.name}</strong> • Records: <strong className="text-white">{activeDataset.cleanedData.length}</strong> • Quality: <strong className="text-white">{activeDataset.qualityReport.score}/100</strong></span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-sky-200">
                <span className="w-2 h-2 rounded-full bg-sky-300" />
                <span>Ready for data ingestion • Upload your dataset in Data Hub to begin</span>
              </span>
            )}
          </div>

        </div>
      </section>

      {/* 2. Server-Side R Computation Engine Status Bar */}
      <section className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#187594] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold font-display">Server-Side R Computation Engine</h3>
              <span className="flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ONLINE (Active API Endpoint: /api/r/*)</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Computations for data hygiene, correlation matrices, OLS regression, and Holt-Winters forecasting are executed on the dedicated server API.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={handleCopyInstall}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold transition-colors border border-slate-700 whitespace-nowrap"
          >
            {copiedInstall ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedInstall ? 'Copied R Command!' : 'Copy R install.packages()'}</span>
          </button>
        </div>
      </section>

      {/* 3. Three Core Computational Engines */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#187594] uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5" />
              <span>Core System Architecture</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 font-display">
              Three-Module AI Analytics Engine
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('about')}
            className="text-xs font-bold text-[#187594] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Explore full R scripts & formulas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Module 1 */}
          <div 
            onClick={() => setActiveTab('data-hub')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-[#187594] transition-all cursor-pointer space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-[#187594]">MODULE 01</span>
                <Database className="w-5 h-5 text-[#187594] group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-base font-bold text-slate-900 font-display mt-2 group-hover:text-[#187594] transition-colors">
                Data Acquisition & Intelligent Processing
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Ingests raw spreadsheets and tables. Cleans missing cells, deduplicates records, and clamps extreme outliers using R <code className="text-[#187594] font-bold">dplyr</code> & <code className="text-[#187594] font-bold">tidyr</code> pipelines via API.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#187594]">
              <span>Launch Data Hub</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Module 2 */}
          <div 
            onClick={() => setActiveTab('eda')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-emerald-500 transition-all cursor-pointer space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">MODULE 02</span>
                <BarChart3 className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-base font-bold text-slate-900 font-display mt-2 group-hover:text-emerald-700 transition-colors">
                Business Intelligence & Predictive Analytics
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Calculates Pearson correlation matrices, exact p-values, OLS regression coefficients, and distributions powered by R <code className="text-emerald-700 font-bold">stats</code> & <code className="text-emerald-700 font-bold">corrplot</code>.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
              <span>Launch Statistical EDA</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Module 3 */}
          <div 
            onClick={() => setActiveTab('forecasting')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-amber-500 transition-all cursor-pointer space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">MODULE 03</span>
                <TrendingUp className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-base font-bold text-slate-900 font-display mt-2 group-hover:text-amber-700 transition-colors">
                Predictive Decision Support Model
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Generates multi-period time-series forecasts with 80% and 95% confidence intervals via R <code className="text-amber-800 font-bold">forecast</code> and dynamic What-If sensitivity scenarios.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-800">
              <span>Launch Forecasting Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* 4. Core System Objectives */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold text-[#187594] uppercase tracking-wider block">Key System Goals</span>
          <h2 className="text-xl font-bold text-slate-900 font-display mt-1">
            Six Core Computational & Decision Objectives
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Designed to replace slow, fragmented manual spreadsheets with a unified, verifiable analytical pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {objectives.map((obj) => (
            <div key={obj.num} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#187594] text-white text-xs font-bold flex items-center justify-center">
                  {obj.num}
                </span>
                <h3 className="text-xs font-bold text-slate-900">{obj.title}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-8">
                {obj.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. End-to-End Decision Support Pipeline */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold text-[#187594] uppercase tracking-wider block">Automated Workflow</span>
          <h2 className="text-xl font-bold text-slate-900 font-display mt-1">
            End-to-End Decision Support Pipeline
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Deterministic data flow from initial upload to AI-grounded strategic executive actions.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {systemWorkflow.map((item) => (
            <div key={item.step} className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-100 text-center space-y-1.5 flex flex-col justify-between">
              <span className="text-xs font-mono font-extrabold text-[#187594] bg-white px-2 py-0.5 rounded-full inline-block mx-auto border border-sky-200">
                {item.step}
              </span>
              <h3 className="text-xs font-bold text-slate-900">{item.title}</h3>
              <p className="text-[11px] text-slate-600 leading-tight">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
