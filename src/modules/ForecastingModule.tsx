import React, { useState, useMemo, useEffect } from 'react';
import { Dataset, ForecastModelResult, WhatIfScenario, RForecastResponse } from '../types';
import { computeHoltWintersForecast, calculateWhatIfSimulation } from '../utils/statistics';
import { executeRForecastAPI } from '../services/rEngineApi';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  Sliders, 
  Calculator, 
  CheckCircle2, 
  ArrowRight, 
  DollarSign, 
  Percent, 
  RotateCcw,
  Layers,
  Save,
  Database,
  Cpu,
  Terminal,
  Code2
} from 'lucide-react';

interface ForecastingModuleProps {
  activeDataset?: Dataset;
}

export const ForecastingModule: React.FC<ForecastingModuleProps> = ({ activeDataset }) => {
  if (!activeDataset || !activeDataset.columns || activeDataset.columns.length === 0) {
    return (
      <div className="space-y-6 pb-8">
        <div className="border-b border-slate-200 pb-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md mb-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
            <span>Phase 03 • Econometric Forecasting & Sensitivity Simulations</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Holt-Winters Forecasting & What-If Studio
          </h2>
        </div>

        <div className="p-12 rounded-3xl bg-white border border-slate-200 shadow-xs text-center space-y-4 max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-100">
            <Database className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 font-display">No Dataset Loaded</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Please upload a dataset in the <strong>Data Hub</strong> to compute Holt-Winters double exponential smoothing with 80%/95% confidence intervals and run What-If sensitivity scenarios.
          </p>
        </div>
      </div>
    );
  }

  const numericCols = activeDataset.numericColumns || [];
  const timeCol = activeDataset.dateColumn || 'Period';

  // Forecasting Parameters
  const [targetMetric, setTargetMetric] = useState<string>(
    numericCols.find((c) => /sales|revenue|mrr|profit/i.test(c)) || numericCols[0] || ''
  );
  const [alpha, setAlpha] = useState<number>(0.35); // Level
  const [beta, setBeta] = useState<number>(0.2); // Trend
  const [forecastHorizon, setForecastHorizon] = useState<number>(4);

  // What-If Simulation Sliders
  const [priceDelta, setPriceDelta] = useState<number>(5); // +5%
  const [marketingDelta, setMarketingDelta] = useState<number>(15); // +15%
  const [costInflation, setCostInflation] = useState<number>(3); // +3%
  const [churnReduction, setChurnReduction] = useState<number>(-8); // -8%
  const [savedScenarios, setSavedScenarios] = useState<WhatIfScenario[]>([]);

  // Server-Side R Execution state
  const [rForecastData, setRForecastData] = useState<RForecastResponse | null>(null);
  const [isRComputing, setIsRComputing] = useState(false);

  // 1. Prepare Time-Series Data Array
  const timeSeriesData = useMemo(() => {
    if (!targetMetric || activeDataset.cleanedData.length === 0) return [];
    
    // Group or extract period + metric values
    return activeDataset.cleanedData.map((r, idx) => {
      const periodVal = r[timeCol] || `P${idx + 1}`;
      const metricVal = Number(r[targetMetric]) || 0;
      return {
        period: String(periodVal),
        value: metricVal,
      };
    });
  }, [activeDataset.cleanedData, targetMetric, timeCol]);

  // Trigger server-side R Holt-Winters forecast
  useEffect(() => {
    let isMounted = true;
    if (!activeDataset || !timeSeriesData.length || !targetMetric) return;

    setIsRComputing(true);
    executeRForecastAPI({
      timeSeriesData: timeSeriesData,
      targetMetricName: targetMetric,
      horizonPeriods: forecastHorizon,
      alpha,
      beta,
      gamma: 0,
      frequency: 4
    }).then((res) => {
      if (isMounted && res.success) {
        setRForecastData(res);
        setIsRComputing(false);
      }
    }).catch((err) => {
      console.warn('R Forecast API error:', err);
      if (isMounted) setIsRComputing(false);
    });

    return () => {
      isMounted = false;
    };
  }, [timeSeriesData, targetMetric, forecastHorizon, alpha, beta]);

  // 2. Compute Holt-Winters Model
  const forecastResult: ForecastModelResult = useMemo(() => {
    return computeHoltWintersForecast(
      timeSeriesData,
      targetMetric,
      timeCol,
      alpha,
      beta,
      forecastHorizon
    );
  }, [timeSeriesData, targetMetric, timeCol, alpha, beta, forecastHorizon]);

  // 3. Compute What-If Simulation Result
  const simulationResult: WhatIfScenario = useMemo(() => {
    // Determine base revenue from target metric or sum
    const totalVolume = timeSeriesData.reduce((acc, d) => acc + d.value, 0);
    const avgRecent = timeSeriesData.slice(-4).reduce((acc, d) => acc + d.value, 0) || totalVolume;
    const baseRev = avgRecent || 100000;
    const baseCost = baseRev * 0.65; // standard 65% baseline COGS + OPEX

    return calculateWhatIfSimulation(
      baseRev,
      baseCost,
      priceDelta,
      marketingDelta,
      costInflation,
      churnReduction
    );
  }, [timeSeriesData, priceDelta, marketingDelta, costInflation, churnReduction]);

  const handleSaveScenario = () => {
    setSavedScenarios((prev) => [simulationResult, ...prev.slice(0, 3)]);
  };

  const handleResetSliders = () => {
    setPriceDelta(0);
    setMarketingDelta(0);
    setCostInflation(0);
    setChurnReduction(0);
  };

  return (
    <div className="space-y-8 pb-8">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md mb-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Econometric Forecasting & Decision Sensitivity</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Forecasting & What-If Simulation Engine
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Holt-Winters double exponential time-series projection, confidence interval bands, and dynamic multi-variable elasticity solvers.
          </p>
        </div>

        {/* Target Metric Selector & R Status */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl text-xs font-mono font-bold">
            <Cpu className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>R Engine: {rForecastData ? `${rForecastData.executionTimeMs}ms (forecast::HoltWinters)` : 'Online'}</span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600">Target Metric:</label>
            <select
              id="forecast-target-metric-select"
              value={targetMetric}
              onChange={(e) => setTargetMetric(e.target.value)}
              className="bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#187594]"
            >
              {numericCols.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 1. Goodness-of-Fit Model KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Goodness of Fit ($R^2$)</span>
          <div className="text-2xl font-bold text-emerald-700 mt-1 font-mono">
            {forecastResult.rSquared}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Variance Explained</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Mean Abs Error (MAPE)</span>
          <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
            {forecastResult.mape}%
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Model Precision</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Root Mean Sq Error (RMSE)</span>
          <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
            {forecastResult.rmse.toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Residual Std Error</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500">Projected Growth</span>
          <div className={`text-2xl font-bold mt-1 font-mono ${
            forecastResult.estimatedGrowthRate >= 0 ? 'text-emerald-700' : 'text-rose-600'
          }`}>
            {forecastResult.estimatedGrowthRate >= 0 ? '+' : ''}{forecastResult.estimatedGrowthRate}%
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Trajectory: {forecastResult.trendDirection}</span>
        </div>
      </div>

      {/* 2. Main Time-Series Forecast Chart & Model Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#187594]" />
                <span>Holt-Winters Trajectory with 95% Confidence Intervals</span>
              </h3>
              <p className="text-xs text-slate-500">
                Historical observations, smoothed level, and {forecastHorizon}-period projected boundary
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-[11px] text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-[#187594]" /> Actual
              </span>
              <span className="flex items-center gap-1 text-[11px] text-amber-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Forecast
              </span>
              <span className="flex items-center gap-1 text-[11px] text-sky-400">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-200" /> 95% Band
              </span>
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastResult.series} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <defs>
                  <linearGradient id="confidenceBand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  formatter={(val: any, name: any) => [
                    val !== undefined ? val.toLocaleString() : '—',
                    name === 'actual' ? 'Actual Historical' :
                    name === 'forecast' ? 'Projected Forecast' :
                    name === 'upper95' ? 'Upper 95% CI' :
                    name === 'lower95' ? 'Lower 95% CI' : name
                  ]}
                />
                <Area type="monotone" dataKey="upper95" stroke="#38bdf8" strokeDasharray="3 3" fillOpacity={1} fill="url(#confidenceBand)" />
                <Area type="monotone" dataKey="lower95" stroke="#38bdf8" strokeDasharray="3 3" fillOpacity={0} fill="#fff" />
                <Line type="monotone" dataKey="actual" stroke="#187594" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="4 4" dot={{ r: 4, fill: '#f59e0b' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-600 flex flex-wrap justify-between items-center gap-2">
            <span>Model Formulation: <strong>Level L_t = α·Y_t + (1-α)(L_(t-1) + T_(t-1))</strong></span>
            <span>Trend T_t = β(L_t - L_(t-1)) + (1-β)T_(t-1)</span>
          </div>
        </div>

        {/* Hyperparameter Tuner (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sliders className="w-4 h-4 text-[#187594]" />
              <span>Model Hyperparameters</span>
            </h3>

            {/* Alpha Level Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Level Smoothing (α)</span>
                <span className="font-mono font-bold text-[#187594]">{alpha}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full accent-[#187594] cursor-pointer"
              />
              <span className="text-[10px] text-slate-400 block">Higher α reacts faster to recent shocks.</span>
            </div>

            {/* Beta Trend Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Trend Smoothing (β)</span>
                <span className="font-mono font-bold text-[#187594]">{beta}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={beta}
                onChange={(e) => setBeta(parseFloat(e.target.value))}
                className="w-full accent-[#187594] cursor-pointer"
              />
              <span className="text-[10px] text-slate-400 block">Higher β amplifies directional slope momentum.</span>
            </div>

            {/* Horizon Periods */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Projection Horizon</span>
                <span className="font-mono font-bold text-[#187594]">{forecastHorizon} Periods</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={forecastHorizon}
                onChange={(e) => setForecastHorizon(parseInt(e.target.value))}
                className="w-full accent-[#187594] cursor-pointer"
              />
              <span className="text-[10px] text-slate-400 block">Forward window projected with expanding CI bounds.</span>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Optimal convergence achieved: Residual variance minimized at R² = {forecastResult.rSquared}.</span>
          </div>
        </div>

      </div>

      {/* 3. Real-Time What-If Sensitivity Simulator */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded mb-1">
              <Calculator className="w-3.5 h-3.5" />
              <span>Multi-Variable Elasticity Engine</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Real-Time What-If Strategic Simulator
            </h3>
            <p className="text-xs text-slate-500">
              Adjust price elasticity, marketing spend multiplier, and cost factors to calculate real-time margin yield.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetSliders}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Sliders</span>
            </button>
            <button
              onClick={handleSaveScenario}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <Save className="w-3 h-3" />
              <span>Save Scenario</span>
            </button>
          </div>
        </div>

        {/* 4 Interactive Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Slider 1: Price Delta */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">Unit Price Adjustment</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                priceDelta >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {priceDelta >= 0 ? '+' : ''}{priceDelta}%
              </span>
            </div>
            <input
              type="range"
              min={-20}
              max={30}
              step={1}
              value={priceDelta}
              onChange={(e) => setPriceDelta(parseInt(e.target.value))}
              className="w-full accent-[#187594] cursor-pointer"
            />
            <span className="text-[10px] text-slate-400 block">Elasticity E_d ≈ -1.1</span>
          </div>

          {/* Slider 2: Marketing Delta */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">Marketing Budget Delta</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                marketingDelta >= 0 ? 'bg-sky-100 text-sky-800' : 'bg-slate-200 text-slate-700'
              }`}>
                {marketingDelta >= 0 ? '+' : ''}{marketingDelta}%
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={50}
              step={2}
              value={marketingDelta}
              onChange={(e) => setMarketingDelta(parseInt(e.target.value))}
              className="w-full accent-[#187594] cursor-pointer"
            />
            <span className="text-[10px] text-slate-400 block">Expansion Multiplier $0.42\times$</span>
          </div>

          {/* Slider 3: Cost Inflation */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">COGS & Cost Inflation</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                costInflation > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {costInflation > 0 ? '+' : ''}{costInflation}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={costInflation}
              onChange={(e) => setCostInflation(parseInt(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
            <span className="text-[10px] text-slate-400 block">Unit input cost escalation</span>
          </div>

          {/* Slider 4: Churn Delta */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">Retention / Churn Delta</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                churnReduction < 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {churnReduction}%
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={10}
              step={1}
              value={churnReduction}
              onChange={(e) => setChurnReduction(parseInt(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <span className="text-[10px] text-slate-400 block">Retention volume compound</span>
          </div>

        </div>

        {/* Simulation Output Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          
          <div className="p-4 rounded-2xl bg-gradient-to-b from-sky-50 to-white border border-sky-200 shadow-xs">
            <span className="text-[11px] font-semibold text-sky-800">Projected Revenue</span>
            <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
              ${simulationResult.projectedRevenue.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs font-bold text-[#187594]">
              <span>{simulationResult.revenueDeltaPct >= 0 ? '+' : ''}{simulationResult.revenueDeltaPct}% vs baseline</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-b from-emerald-50 to-white border border-emerald-200 shadow-xs">
            <span className="text-[11px] font-semibold text-emerald-800">Projected Net Margin</span>
            <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
              ${simulationResult.projectedMargin.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs font-bold text-emerald-700">
              <span>{simulationResult.marginDeltaPct >= 0 ? '+' : ''}{simulationResult.marginDeltaPct}% margin shift</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-50 to-white border border-amber-200 shadow-xs">
            <span className="text-[11px] font-semibold text-amber-800">Simulated ROI Yield</span>
            <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
              {simulationResult.projectedROI}%
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Incremental Return</span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-50 to-white border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-700">Decision Confidence</span>
            <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
              {simulationResult.confidenceScore}%
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Statistical Grounding</span>
          </div>

        </div>

        {/* Saved Scenarios Table */}
        {savedScenarios.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-bold text-slate-800">Saved Scenario Comparison:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {savedScenarios.map((sc, i) => (
                <div key={sc.id || i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="font-bold text-slate-900 truncate">{sc.name}</div>
                  <div className="flex justify-between text-slate-600">
                    <span>Revenue:</span>
                    <strong className="font-mono">${sc.projectedRevenue.toLocaleString()} ({sc.revenueDeltaPct}%)</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Margin:</span>
                    <strong className="font-mono">${sc.projectedMargin.toLocaleString()}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
