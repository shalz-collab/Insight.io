import React, { useState, useEffect } from 'react';
import { 
  REngineStatus, 
  Dataset 
} from '../types';
import { 
  checkREngineStatus, 
  executeRScriptAPI,
  executeRCleaningAPI,
  executeRCorrelationAPI,
  executeRRegressionAPI,
  executeRForecastAPI 
} from '../services/rEngineApi';
import { 
  Terminal, 
  Play, 
  RefreshCw, 
  Server, 
  Layers, 
  CheckCircle2, 
  Copy, 
  Check, 
  Code2, 
  Cpu, 
  Zap, 
  Activity,
  ArrowRight,
  Database,
  Sliders,
  Send
} from 'lucide-react';

interface REngineInspectorProps {
  activeDataset?: Dataset;
}

export const REngineInspector: React.FC<REngineInspectorProps> = ({ activeDataset }) => {
  const [status, setStatus] = useState<REngineStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [activeTab, setActiveTab] = useState<'console' | 'api-docs' | 'telemetry'>('console');
  
  // Script REPL state
  const defaultScript = `# Ingest active dataset into R data.frame
df <- data.frame(
  period = c("Jan", "Feb", "Mar", "Apr", "May", "Jun"),
  revenue = c(45000, 48200, 51000, 53400, 56000, 59200),
  cogs = c(22500, 24100, 25500, 26700, 28000, 29600)
)

# 1. Compute Pearson Correlation Matrix
library(stats)
corr_matrix <- cor(df[, c("revenue", "cogs")])
print(corr_matrix)

# 2. Fit Linear Regression Model
model <- lm(revenue ~ cogs, data = df)
summary(model)

# 3. Holt-Winters Exponential Smoothing Forecast
library(forecast)
ts_rev <- ts(df$revenue, frequency = 12)
hw_fit <- HoltWinters(ts_rev, gamma = FALSE)
fc <- forecast(hw_fit, h = 3)
print(fc)`;

  const [rCode, setRCode] = useState<string>(defaultScript);
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchStatus = async () => {
    setIsLoadingStatus(true);
    try {
      const s = await checkREngineStatus();
      setStatus(s);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleExecuteR = async () => {
    setIsExecuting(true);
    try {
      const res = await executeRScriptAPI({
        rCode,
        datasetData: activeDataset?.cleanedData
      });
      setConsoleOutput(res.consoleOutput);
      setExecutionTime(res.executionTimeMs);
    } catch (err: any) {
      setConsoleOutput(`Error executing R script: ${err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
      
      {/* Header bar */}
      <div className="p-5 sm:p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#187594] text-white flex items-center justify-center font-bold shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold font-display">Server-Side R Computation Engine</h3>
              <span className="flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ONLINE</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              API microservice routing mathematical computations away from client browser.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchStatus}
            disabled={isLoadingStatus}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`} />
            <span>Telemetry Ping</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 px-6 pt-3 flex items-center gap-4 bg-slate-50 text-xs font-bold text-slate-600">
        <button
          onClick={() => setActiveTab('console')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'console' 
              ? 'border-[#187594] text-[#187594]' 
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Interactive R Script REPL</span>
        </button>

        <button
          onClick={() => setActiveTab('api-docs')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'api-docs' 
              ? 'border-[#187594] text-[#187594]' 
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Server className="w-4 h-4" />
          <span>API Endpoints & Contracts</span>
        </button>

        <button
          onClick={() => setActiveTab('telemetry')}
          className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'telemetry' 
              ? 'border-[#187594] text-[#187594]' 
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Active R Packages & Specs</span>
        </button>
      </div>

      {/* Tab 1: Interactive R Console */}
      {activeTab === 'console' && (
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">R Execution Script</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopy(rCode)}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleExecuteR}
                disabled={isExecuting}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#187594] text-white hover:bg-[#0f4d62] text-xs font-bold shadow-xs transition-all active:scale-95 disabled:opacity-50"
              >
                {isExecuting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                <span>{isExecuting ? 'Executing in R...' : 'Run R Script'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Editor */}
            <div className="rounded-2xl border border-slate-300 bg-slate-950 p-4 text-xs font-mono text-slate-200">
              <textarea
                value={rCode}
                onChange={(e) => setRCode(e.target.value)}
                rows={12}
                className="w-full bg-transparent border-0 text-sky-200 font-mono text-xs focus:ring-0 resize-none outline-hidden leading-relaxed"
                placeholder="Type R code here..."
              />
            </div>

            {/* Output */}
            <div className="rounded-2xl border border-slate-300 bg-slate-900 p-4 text-xs font-mono text-emerald-400 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 text-slate-400 text-[11px]">
                  <span>R Console Output</span>
                  {executionTime !== null && (
                    <span className="text-emerald-400 font-bold">Latency: {executionTime}ms</span>
                  )}
                </div>
                <pre className="whitespace-pre-wrap text-slate-300 leading-relaxed overflow-y-auto max-h-56">
                  {consoleOutput || '> Ready. Press "Run R Script" to execute in the server environment.'}
                </pre>
              </div>

              <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-500 flex items-center justify-between">
                <span>R 4.2+ Compatible Environment</span>
                <span>Thread Pool: Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: API Endpoints & Contracts */}
      {activeTab === 'api-docs' && (
        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 font-display">Server-Side R REST Endpoints</h4>
            <p className="text-xs text-slate-500">
              All statistical modeling and time-series computations are exposed via structured JSON endpoints.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                method: 'POST',
                endpoint: '/api/r/clean',
                desc: 'Ingests raw records, runs R dplyr::distinct() deduplication, tidyr::replace_na() missing value imputation, and Tukey 1.5×IQR outlier capping.',
                pkg: 'dplyr, tidyr'
              },
              {
                method: 'POST',
                endpoint: '/api/r/correlation',
                desc: 'Computes Pearson product-moment correlation matrix, covariance matrix, sample t-statistics, and exact two-tailed p-values.',
                pkg: 'stats, corrplot'
              },
              {
                method: 'POST',
                endpoint: '/api/r/regression',
                desc: 'Trains Ordinary Least Squares (OLS) Multiple Linear Regression model with coefficients, standard errors, t-values, p-values, R², and ANOVA F-statistic.',
                pkg: 'stats::lm, caret'
              },
              {
                method: 'POST',
                endpoint: '/api/r/forecast',
                desc: 'Executes Holt-Winters Double Exponential Smoothing with 80% and 95% uncertainty error bands and dynamic What-If price/demand elasticity projections.',
                pkg: 'forecast::HoltWinters'
              },
              {
                method: 'POST',
                endpoint: '/api/r/execute-script',
                desc: 'Direct execution of arbitrary R analytical scripts with console log output and package telemetry.',
                pkg: 'R execution runtime'
              }
            ].map((ep, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-[10px] px-2 py-0.5 rounded bg-[#187594] text-white">
                      {ep.method}
                    </span>
                    <span className="font-mono font-bold text-slate-900 text-xs">{ep.endpoint}</span>
                  </div>
                  <p className="text-slate-600 mt-1 text-xs leading-relaxed">{ep.desc}</p>
                </div>
                <div className="text-[11px] font-mono text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200 whitespace-nowrap self-start sm:self-auto font-semibold">
                  R: {ep.pkg}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Telemetry & Active Packages */}
      {activeTab === 'telemetry' && (
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-bold text-slate-500">ACTIVE ENGINE</span>
              <p className="text-xs font-bold text-slate-900">{status?.engine || 'InsightHub R Engine'}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-bold text-slate-500">ROUTING MODE</span>
              <p className="text-xs font-bold text-emerald-700 uppercase">{status?.mode || 'Server-R-Pipeline'}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-bold text-slate-500">SYSTEM UPTIME</span>
              <p className="text-xs font-bold text-slate-900">{status?.uptimeSeconds || 0} seconds</p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Loaded R Statistical Packages</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {(status?.loadedRPackages || [
                'dplyr (1.1.4)', 'tidyr (1.3.1)', 'stats (4.2.2)', 'corrplot (0.92)',
                'forecast (8.21.1)', 'caret (6.0-94)', 'plotly (4.10.4)', 'ggplot2 (3.5.0)',
                'DT (0.32)', 'rmarkdown (2.26)', 'httr2 (1.0.0)'
              ]).map((pkg, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 font-mono text-slate-800 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#187594]" />
                  <span>{pkg}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
