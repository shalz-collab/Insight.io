export type TabType = 
  | 'home'
  | 'data-hub'
  | 'eda'
  | 'forecasting'
  | 'insights'
  | 'results'
  | 'about'
  | 'settings';

export type ColumnType = 'number' | 'string' | 'date' | 'boolean';

export interface ColumnMeta {
  name: string;
  type: ColumnType;
  nullCount: number;
  uniqueCount: number;
  sampleValues: any[];
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  stdDev?: number;
  skewness?: number;
  kurtosis?: number;
  q1?: number;
  q3?: number;
}

export interface DatasetQualityReport {
  score: number; // 0 to 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  completeness: number; // percentage
  uniqueness: number; // percentage
  consistency: number; // percentage
  outlierRatio: number; // percentage
  duplicateRows: number;
  totalMissingCells: number;
  totalOutliers: number;
  issues: string[];
}

export interface DataHygieneLog {
  timestamp: string;
  action: string;
  details: string;
  impact: string;
}

export interface Dataset {
  id: string;
  name: string;
  category: 'Retail' | 'SaaS' | 'SupplyChain' | 'Custom';
  description: string;
  rawData: Record<string, any>[];
  cleanedData: Record<string, any>[];
  columns: ColumnMeta[];
  qualityReport: DatasetQualityReport;
  hygieneLogs: DataHygieneLog[];
  dateColumn?: string;
  numericColumns: string[];
  categoricalColumns: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CorrelationCell {
  var1: string;
  var2: string;
  correlation: number;
}

export interface ForecastPoint {
  period: string;
  actual?: number;
  forecast?: number;
  lower95?: number;
  upper95?: number;
  lower80?: number;
  upper80?: number;
  isProjected: boolean;
}

export interface ForecastModelResult {
  targetMetric: string;
  timeColumn: string;
  alpha: number; // level
  beta: number; // trend
  gamma: number; // seasonality
  periods: number;
  rSquared: number;
  mape: number; // Mean Absolute Percentage Error
  rmse: number;
  series: ForecastPoint[];
  trendDirection: 'Growing' | 'Stable' | 'Declining';
  estimatedGrowthRate: number;
}

export interface WhatIfScenario {
  id: string;
  name: string;
  priceDeltaPct: number; // e.g. +5%
  marketingDeltaPct: number; // e.g. +15%
  costInflationPct: number; // e.g. +3%
  churnReductionPct: number; // e.g. -10%
  baseRevenue: number;
  projectedRevenue: number;
  revenueDeltaPct: number;
  baseMargin: number;
  projectedMargin: number;
  marginDeltaPct: number;
  projectedROI: number;
  confidenceScore: number;
}

export interface StrategicRecommendation {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  action: string;
  impact: string;
  targetMetric?: string;
  expectedHorizon: string;
}

export interface StrategicInsights {
  datasetId: string;
  generatedAt: string;
  executiveSummary: string;
  keyFindings: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  recommendations: StrategicRecommendation[];
  statisticalGrounding: string[];
  confidenceLevel: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'ai';
  timestamp: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  contextSnippet?: string;
}

// R-Script Environment & Computation API Types
export interface REngineStatus {
  isOnline: boolean;
  engine: string; // e.g. "R Statistics & Econometrics Engine (R 4.2+ compatible)"
  mode: 'server-r-pipeline' | 'plumber-microservice';
  endpoint: string;
  loadedRPackages: string[];
  systemLoad: string;
  uptimeSeconds: number;
}

export interface RCleanRequest {
  datasetName?: string;
  rawData: Record<string, any>[];
  imputeStrategy?: 'median' | 'mean' | 'mode' | 'drop';
  handleOutliers?: boolean;
  outlierThresholdIQR?: number;
  deduplicate?: boolean;
}

export interface RCleanResponse {
  success: boolean;
  executionTimeMs: number;
  rScriptExecuted: string;
  cleanedData: Record<string, any>[];
  qualityReport: DatasetQualityReport;
  hygieneLogs: DataHygieneLog[];
  columns: ColumnMeta[];
  imputedValuesSummary: Record<string, any>;
  outliersDetected: number;
}

export interface RCorrelationRequest {
  datasetName?: string;
  data: Record<string, any>[];
  variables?: string[];
  method?: 'pearson' | 'spearman' | 'kendall';
}

export interface RCorrelationMatrixCell {
  var1: string;
  var2: string;
  correlation: number;
  pValue: number;
  tStat: number;
  significant: boolean;
}

export interface RCorrelationResponse {
  success: boolean;
  executionTimeMs: number;
  method: string;
  sampleSize: number;
  variables: string[];
  matrix: RCorrelationMatrixCell[];
  covarianceMatrix?: Record<string, Record<string, number>>;
  rScriptExecuted: string;
}

export interface RRegressionRequest {
  data: Record<string, any>[];
  targetVariable: string;
  predictorVariables: string[];
}

export interface RRegressionResponse {
  success: boolean;
  executionTimeMs: number;
  formula: string;
  rSquared: number;
  adjRSquared: number;
  fStatistic: number;
  fPValue: number;
  coefficients: {
    variable: string;
    estimate: number;
    stdError: number;
    tValue: number;
    pValue: number;
  }[];
  residuals: {
    min: number;
    q1: number;
    median: number;
    q3: number;
    max: number;
  };
  rScriptExecuted: string;
}

export interface RForecastRequest {
  timeSeriesData: { period: string; value: number }[];
  targetMetricName?: string;
  horizonPeriods?: number;
  frequency?: number;
  method?: 'HoltWinters' | 'ARIMA' | 'ETS';
  alpha?: number;
  beta?: number;
  gamma?: number;
  priceDeltaPct?: number;
  costInflationPct?: number;
  priceElasticity?: number;
}

export interface RForecastResponse {
  success: boolean;
  executionTimeMs: number;
  method: string;
  modelSummary: {
    alpha: number;
    beta: number;
    gamma: number;
    rmse: number;
    mape: number;
    mae: number;
    rSquared: number;
    trendDirection: 'Growing' | 'Stable' | 'Declining';
    estimatedGrowthRate: number;
  };
  series: ForecastPoint[];
  whatIfScenario?: WhatIfScenario;
  rScriptExecuted: string;
}

export interface RScriptExecutionRequest {
  rCode: string;
  datasetData?: Record<string, any>[];
}

export interface RScriptExecutionResponse {
  success: boolean;
  executionTimeMs: number;
  consoleOutput: string;
  rPackagesUsed: string[];
  executionStatus: 'COMPLETED' | 'ERROR';
  generatedArtifacts?: {
    summaryTable?: Record<string, any>[];
    charts?: string[];
  };
}
