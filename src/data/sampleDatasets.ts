import { Dataset, ColumnMeta } from '../types';
import { inferColumnType, computeColumnStatistics, computeDatasetQuality } from '../utils/statistics';

// Helper to create a fully processed Dataset structure from user-uploaded raw JSON/CSV rows
export function createDatasetFromRaw(
  id: string,
  name: string,
  category: 'Retail' | 'SaaS' | 'SupplyChain' | 'Custom',
  description: string,
  rawData: Record<string, any>[]
): Dataset {
  if (!rawData || rawData.length === 0) {
    return {
      id,
      name,
      category,
      description,
      rawData: [],
      cleanedData: [],
      columns: [],
      qualityReport: {
        score: 100,
        grade: 'A+',
        completeness: 100,
        uniqueness: 100,
        consistency: 100,
        outlierRatio: 0,
        duplicateRows: 0,
        totalMissingCells: 0,
        totalOutliers: 0,
        issues: [],
      },
      hygieneLogs: [],
      numericColumns: [],
      categoricalColumns: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const columnNames = Object.keys(rawData[0]);
  const columns: ColumnMeta[] = columnNames.map((colName) => {
    const values = rawData.map((row) => row[colName]);
    const type = inferColumnType(values);
    const stats = computeColumnStatistics(values, type);
    return {
      name: colName,
      type,
      nullCount: stats.nullCount || 0,
      uniqueCount: stats.uniqueCount || 0,
      sampleValues: stats.sampleValues || [],
      min: stats.min,
      max: stats.max,
      mean: stats.mean,
      median: stats.median,
      stdDev: stats.stdDev,
      skewness: stats.skewness,
      kurtosis: stats.kurtosis,
      q1: stats.q1,
      q3: stats.q3,
    };
  });

  const numericColumns = columns.filter((c) => c.type === 'number').map((c) => c.name);
  const categoricalColumns = columns.filter((c) => c.type === 'string' || c.type === 'boolean').map((c) => c.name);
  const dateColumn = columns.find((c) => c.type === 'date')?.name || columnNames.find((n) => /date|timestamp|period|month|year|day|time/i.test(n));

  const qualityReport = computeDatasetQuality(rawData, columns);

  return {
    id,
    name,
    category,
    description,
    rawData: JSON.parse(JSON.stringify(rawData)),
    cleanedData: JSON.parse(JSON.stringify(rawData)),
    columns,
    qualityReport,
    hygieneLogs: [
      {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'Ingestion & Schema Typing',
        details: `Ingested ${rawData.length} records across ${columns.length} dimensions (${numericColumns.length} numeric, ${categoricalColumns.length} categorical).`,
        impact: `Baseline Health Score: ${qualityReport.score}/100 (${qualityReport.grade})`,
      },
    ],
    dateColumn,
    numericColumns,
    categoricalColumns,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// No fake preloaded datasets - starts empty, purely ready for user-uploaded data
export const INITIAL_DATASETS: Dataset[] = [];
