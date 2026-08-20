import React, { useState, useMemo, useEffect } from 'react';
import { Dataset, ColumnMeta, RCorrelationResponse, RRegressionResponse } from '../types';
import { computePearsonCorrelation } from '../utils/statistics';
import { executeRCorrelationAPI, executeRRegressionAPI } from '../services/rEngineApi';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { 
  BarChart3, 
  Activity, 
  Grid3X3, 
  SlidersHorizontal, 
  Layers, 
  Sigma,
  Info,
  TrendingUp,
  Percent,
  Upload,
  Database,
  Terminal,
  Cpu,
  CheckCircle2
} from 'lucide-react';

interface EdaModuleProps {
  activeDataset?: Dataset;
  onGoToDataHub?: () => void;
}

const COLORS = ['#187594', '#38bdf8', '#0284c7', '#0369a1', '#075985', '#0c4a6e', '#10b981', '#f59e0b', '#6366f1'];

export const EdaModule: React.FC<EdaModuleProps> = ({ activeDataset, onGoToDataHub }) => {
  if (!activeDataset || !activeDataset.columns || activeDataset.columns.length === 0) {
    return (
      <div className="space-y-6 pb-8">
        <div className="border-b border-slate-200 pb-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#187594] bg-sky-50 px-2.5 py-1 rounded-md mb-1.5">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Phase 02 • Statistical Distribution & Correlation Manifold</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Exploratory Data Analysis (EDA)
          </h2>
        </div>

        <div className="p-12 rounded-3xl bg-white border border-slate-200 shadow-xs text-center space-y-4 max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 text-[#187594] flex items-center justify-center mx-auto border border-sky-100">
            <Database className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 font-display">No Dataset Ingested Yet</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Please upload your real dataset (CSV or JSON) in the <strong>Data Hub</strong> to compute Pearson correlation matrices, bivariate scatter regressions, and distribution histograms.
          </p>
        </div>
      </div>
    );
  }

  const numericCols = activeDataset.numericColumns || [];
  const categoricalCols = activeDataset.categoricalColumns || [];

  // Selected variables for charts
  const [selectedPrimaryCol, setSelectedPrimaryCol] = useState<string>(numericCols[0] || '');
  const [selectedScatterX, setSelectedScatterX] = useState<string>(numericCols[0] || '');
  const [selectedScatterY, setSelectedScatterY] = useState<string>(numericCols[1] || numericCols[0] || '');
  const [selectedCategoricalCol, setSelectedCategoricalCol] = useState<string>(categoricalCols[0] || '');
  const [histogramBins, setHistogramBins] = useState<number>(10);

  // Server-Side R Execution state
  const [rCorrelationData, setRCorrelationData] = useState<RCorrelationResponse | null>(null);
  const [rRegressionData, setRRegressionData] = useState<RRegressionResponse | null>(null);
  const [isRComputing, setIsRComputing] = useState(false);

  // Trigger server-side R calculation
  useEffect(() => {
    let isMounted = true;
    if (!activeDataset || !activeDataset.cleanedData.length) return;

    setIsRComputing(true);
    Promise.all([
      executeRCorrelationAPI({
        data: activeDataset.cleanedData,
        variables: numericCols,
        method: 'pearson'
      }),
      selectedScatterX && selectedScatterY ? executeRRegressionAPI({
        data: activeDataset.cleanedData,
        targetVariable: selectedScatterY,
        predictorVariables: [selectedScatterX]
      }) : Promise.resolve(null)
    ]).then(([corrRes, regRes]) => {
      if (isMounted) {
        setRCorrelationData(corrRes);
        if (regRes) setRRegressionData(regRes);
        setIsRComputing(false);
      }
    }).catch((err) => {
      console.warn('R Engine EDA API error:', err);
      if (isMounted) setIsRComputing(false);
    });

    return () => {
      isMounted = false;
    };
  }, [activeDataset?.cleanedData, numericCols, selectedScatterX, selectedScatterY]);

  // 1. Compute Pearson Correlation Matrix
  const correlationMatrix = useMemo(() => {
    const matrix: { var1: string; var2: string; r: number }[] = [];
    for (let i = 0; i < numericCols.length; i++) {
      for (let j = 0; j < numericCols.length; j++) {
        const col1 = numericCols[i];
        const col2 = numericCols[j];
        const vals1 = activeDataset.cleanedData.map((r) => Number(r[col1]));
        const vals2 = activeDataset.cleanedData.map((r) => Number(r[col2]));
        const r = computePearsonCorrelation(vals1, vals2);
        matrix.push({ var1: col1, var2: col2, r });
      }
    }
    return matrix;
  }, [activeDataset.cleanedData, numericCols]);

  // 2. Compute Histogram Distribution for Selected Primary Column
  const histogramData = useMemo(() => {
    if (!selectedPrimaryCol) return [];
    const values = activeDataset.cleanedData
      .map((r) => Number(r[selectedPrimaryCol]))
      .filter((v) => !isNaN(v));

    if (values.length === 0) return [];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const step = range / histogramBins;

    const bins = Array.from({ length: histogramBins }, (_, i) => ({
      binStart: min + i * step,
      binEnd: min + (i + 1) * step,
      binLabel: `${(min + i * step).toFixed(1)} - ${(min + (i + 1) * step).toFixed(1)}`,
      count: 0,
    }));

    values.forEach((v) => {
      let binIdx = Math.floor((v - min) / step);
      if (binIdx >= histogramBins) binIdx = histogramBins - 1;
      if (binIdx >= 0 && binIdx < histogramBins) {
        bins[binIdx].count++;
      }
    });

    return bins;
  }, [activeDataset.cleanedData, selectedPrimaryCol, histogramBins]);

  // 3. Compute Scatter Plot Data with Linear Regression
  const scatterData = useMemo(() => {
    if (!selectedScatterX || !selectedScatterY) return { points: [], slope: 0, intercept: 0, r2: 0 };
    const points: { x: number; y: number }[] = [];
    const xVals: number[] = [];
    const yVals: number[] = [];

    activeDataset.cleanedData.forEach((r) => {
      const x = Number(r[selectedScatterX]);
      const y = Number(r[selectedScatterY]);
      if (!isNaN(x) && !isNaN(y)) {
        points.push({ x, y });
        xVals.push(x);
        yVals.push(y);
      }
    });

    // Linear regression y = mx + c
    const n = points.length;
    if (n < 2) return { points, slope: 0, intercept: 0, r2: 0 };

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
    points.forEach((p) => {
      sumX += p.x;
      sumY += p.y;
      sumXY += p.x * p.y;
      sumX2 += p.x * p.x;
      sumY2 += p.y * p.y;
    });

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX || 1);
    const intercept = (sumY - slope * sumX) / n;
    const r = computePearsonCorrelation(xVals, yVals);
    const r2 = Number((r * r).toFixed(3));

    return {
      points,
      slope: Number(slope.toFixed(3)),
      intercept: Number(intercept.toFixed(3)),
      r2,
      r,
    };
  }, [activeDataset.cleanedData, selectedScatterX, selectedScatterY]);

  // 4. Categorical Breakdown Aggregation
  const categoricalData = useMemo(() => {
    if (!selectedCategoricalCol) return [];
    const counts: Record<string, number> = {};
    activeDataset.cleanedData.forEach((r) => {
      const val = String(r[selectedCategoricalCol] || 'Unspecified');
      counts[val] = (counts[val] || 0) + 1;
    });

    return Object.entries(counts).map(([name, count]) => ({
      name,
      value: count,
      percentage: Number(((count / activeDataset.cleanedData.length) * 100).toFixed(1)),
    }));
  }, [activeDataset.cleanedData, selectedCategoricalCol]);

  // Primary column stats helper
  const primaryColStats = activeDataset.columns.find((c) => c.name === selectedPrimaryCol);

  // Heatmap background color interpolator
  const getCorrelationColor = (r: number) => {
    if (r === 1) return 'bg-[#187594] text-white font-bold';
    if (r > 0.7) return 'bg-[#187594]/85 text-white font-semibold';
    if (r > 0.4) return 'bg-[#38bdf8]/40 text-slate-900 font-medium';
    if (r > 0.1) return 'bg-sky-100/60 text-slate-700';
    if (r >= -0.1) return 'bg-slate-50 text-slate-400';
    if (r > -0.4) return 'bg-rose-100/60 text-rose-800';
    if (r > -0.7) return 'bg-rose-300 text-rose-950 font-medium';
    return 'bg-rose-500 text-white font-bold';
  };

  return (
    <div className="space-y-8 pb-8">
      
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#187594] bg-sky-50 px-2.5 py-1 rounded-md mb-1.5">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Statistical Distribution & Correlation Manifold</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Exploratory Data Analysis (EDA)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Evaluate statistical central tendencies, bivariate correlations, density distributions, and categorical breakdowns.
          </p>
        </div>

        {/* Primary Focus Dimension Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl text-xs font-mono font-bold">
            <Cpu className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>R Engine: {rCorrelationData ? `${rCorrelationData.executionTimeMs}ms (stats::cor)` : 'Online'}</span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600">Focus Dimension:</label>
            <select
              id="eda-primary-column-select"
              value={selectedPrimaryCol}
              onChange={(e) => setSelectedPrimaryCol(e.target.value)}
              className="bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#187594]"
            >
              {numericCols.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 1. Statistical KPI Cards for Selected Primary Column */}
      {primaryColStats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Arithmetic Mean (μ)</span>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {primaryColStats.mean !== undefined ? primaryColStats.mean.toLocaleString() : '—'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Central Tendency</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Median (Q₂)</span>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {primaryColStats.median !== undefined ? primaryColStats.median.toLocaleString() : '—'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">50th Percentile</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Std Deviation (σ)</span>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {primaryColStats.stdDev !== undefined ? primaryColStats.stdDev.toLocaleString() : '—'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Dispersion Spread</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Skewness Measure</span>
            <div className={`text-xl font-bold mt-1 font-mono ${
              Math.abs(primaryColStats.skewness || 0) > 1 ? 'text-amber-600' : 'text-emerald-700'
            }`}>
              {primaryColStats.skewness !== undefined ? primaryColStats.skewness : '0.00'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {(primaryColStats.skewness || 0) > 0.5 ? 'Right Skewed' : (primaryColStats.skewness || 0) < -0.5 ? 'Left Skewed' : 'Symmetric'}
            </span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Kurtosis (Tails)</span>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {primaryColStats.kurtosis !== undefined ? primaryColStats.kurtosis : '0.00'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Peak/Tail Thickness</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Interquartile (IQR)</span>
            <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
              {primaryColStats.q1 !== undefined && primaryColStats.q3 !== undefined
                ? Number((primaryColStats.q3 - primaryColStats.q1).toFixed(2)).toLocaleString()
                : '—'}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Q₃ - Q₁ Range</span>
          </div>

        </div>
      )}

      {/* 2. Correlation Matrix Heatmap & Distribution Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Pearson Correlation Heatmap (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                <Grid3X3 className="w-4 h-4 text-[#187594]" />
                <span>Pearson Correlation Matrix Heatmap ($r$)</span>
              </h3>
              <p className="text-xs text-slate-500">Pairwise correlation coefficients across all numerical dimensions</p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl p-2 bg-slate-50/50">
            <table className="w-full text-center text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-left text-slate-400 font-normal">Dimension</th>
                  {numericCols.map((c) => (
                    <th key={c} className="p-2 font-bold text-slate-700 text-[11px] truncate max-w-[90px]" title={c}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {numericCols.map((rowCol) => (
                  <tr key={rowCol}>
                    <td className="p-2 text-left font-bold text-slate-900 text-[11px] truncate max-w-[110px]" title={rowCol}>
                      {rowCol}
                    </td>
                    {numericCols.map((colCol) => {
                      const cell = correlationMatrix.find((m) => m.var1 === rowCol && m.var2 === colCol);
                      const r = cell ? cell.r : 0;
                      return (
                        <td key={colCol} className="p-1">
                          <div
                            className={`p-2 rounded-lg text-[11px] font-mono transition-transform hover:scale-110 shadow-xs cursor-default ${getCorrelationColor(r)}`}
                            title={`Correlation between ${rowCol} and ${colCol}: r = ${r}`}
                          >
                            {r.toFixed(2)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#187594]" /> Strong Pos (+0.7 to +1.0)</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-sky-200" /> Mod Pos (+0.3 to +0.7)</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-400" /> Negative (-0.3 to -1.0)</span>
            </div>
            <span className="font-semibold text-slate-700">Formula: r = Cov(X,Y) / (σ_X · σ_Y)</span>
          </div>
        </div>

        {/* Histogram Distribution (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#187594]" />
                  <span>Frequency Histogram</span>
                </h3>
                <p className="text-xs text-slate-500">Distribution density for &quot;{selectedPrimaryCol}&quot;</p>
              </div>

              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-500">Bins:</span>
                <select
                  value={histogramBins}
                  onChange={(e) => setHistogramBins(Number(e.target.value))}
                  className="bg-slate-50 text-slate-800 text-xs p-1 rounded-lg border border-slate-200"
                >
                  <option value={6}>6</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>

            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="binLabel" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    formatter={(val: any) => [`${val} records`, 'Frequency']}
                    labelFormatter={(label) => `Range: ${label}`}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  />
                  <Bar dataKey="count" fill="#187594" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-600 flex justify-between items-center">
            <span>Range: <strong>{primaryColStats?.min}</strong> to <strong>{primaryColStats?.max}</strong></span>
            <span>Spread ($\sigma$): <strong>{primaryColStats?.stdDev}</strong></span>
          </div>
        </div>

      </div>

      {/* 3. Bivariate Scatter Regression & Categorical Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Scatter Plot with Trendline (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#187594]" />
                <span>Bivariate Scatter Regression</span>
              </h3>
              <p className="text-xs text-slate-500">Linear regression model & goodness-of-fit $R^2$</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <select
                value={selectedScatterX}
                onChange={(e) => setSelectedScatterX(e.target.value)}
                className="bg-slate-50 text-slate-800 p-1.5 rounded-lg border border-slate-200 text-xs"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>X: {c}</option>
                ))}
              </select>
              <span className="text-slate-400 font-bold">vs</span>
              <select
                value={selectedScatterY}
                onChange={(e) => setSelectedScatterY(e.target.value)}
                className="bg-slate-50 text-slate-800 p-1.5 rounded-lg border border-slate-200 text-xs"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>Y: {c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="x" name={selectedScatterX} tick={{ fontSize: 10 }} label={{ value: selectedScatterX, position: 'bottom', offset: 0, fontSize: 11 }} />
                <YAxis dataKey="y" name={selectedScatterY} tick={{ fontSize: 10 }} label={{ value: selectedScatterY, angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  formatter={(val: any, name: any) => [val, name]}
                />
                <Scatter name="Data Point" data={scatterData.points} fill="#187594" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 bg-sky-50/70 rounded-xl border border-sky-200 text-xs text-sky-950 flex flex-wrap justify-between items-center gap-2">
            <span>Regression Equation: <strong className="font-mono">Y = {scatterData.slope}X + {scatterData.intercept}</strong></span>
            <span>Correlation: <strong className="font-mono">r = {scatterData.r}</strong></span>
            <span>Variance Explained: <strong className="font-mono">R² = {scatterData.r2}</strong></span>
          </div>
        </div>

        {/* Categorical Distribution Pie/Bar (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                  <Percent className="w-4 h-4 text-[#187594]" />
                  <span>Categorical Breakdown</span>
                </h3>
                <p className="text-xs text-slate-500">Segment share and volume distribution</p>
              </div>

              {categoricalCols.length > 0 && (
                <select
                  value={selectedCategoricalCol}
                  onChange={(e) => setSelectedCategoricalCol(e.target.value)}
                  className="bg-slate-50 text-slate-800 p-1.5 rounded-lg border border-slate-200 text-xs"
                >
                  {categoricalCols.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              )}
            </div>

            {categoricalCols.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No discrete categorical fields found in this dataset.
              </div>
            ) : (
              <div className="h-60 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoricalData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={42}
                      paddingAngle={3}
                      label={({ name, percentage }) => `${name} (${percentage}%)`}
                    >
                      {categoricalData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                      formatter={(val: any) => [`${val} items`, 'Count']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
            {categoricalData.slice(0, 3).map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <strong>{item.name}</strong>
                </span>
                <span className="font-mono text-slate-800">{item.value} rows ({item.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
