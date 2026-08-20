import React, { useState, useRef } from 'react';
import { Dataset, ColumnMeta } from '../types';
import Papa from 'papaparse';
import { createDatasetFromRaw } from '../data/sampleDatasets';
import { executeRCleaningAPI } from '../services/rEngineApi';
import { 
  Upload, 
  FileSpreadsheet, 
  ShieldCheck, 
  Trash2, 
  RotateCcw, 
  Download, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  Database, 
  ArrowUpDown, 
  FileCheck, 
  RefreshCw, 
  PlusCircle,
  Zap,
  FileText,
  ClipboardPaste,
  Layers,
  ArrowRight,
  Info
} from 'lucide-react';

interface DataHubModuleProps {
  activeDataset?: Dataset;
  onUpdateDataset: (updated: Dataset) => void;
  onAddDataset: (newDataset: Dataset) => void;
  datasets: Dataset[];
  onSelectDataset: (id: string) => void;
}

export const DataHubModule: React.FC<DataHubModuleProps> = ({
  activeDataset,
  onUpdateDataset,
  onAddDataset,
  datasets = [],
  onSelectDataset,
}) => {
  const [imputationMethod, setImputationMethod] = useState<'mean' | 'median' | 'mode' | 'ffill' | 'drop'>('mean');
  const [imputationTargetCol, setImputationTargetCol] = useState<string>('all');
  const [outlierAction, setOutlierAction] = useState<'trim' | 'cap'>('trim');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  
  // Direct text paste ingestion state
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pasteDataName, setPasteDataName] = useState('My Uploaded Dataset');
  const [pastedContent, setPastedContent] = useState('');
  const [pasteError, setPasteError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageSize = 10;

  const showFeedback = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  // CSV / JSON File Ingestion Handler
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);

    if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content);
          const rawArray = Array.isArray(parsed) ? parsed : (parsed.data || parsed.records || [parsed]);
          if (rawArray.length > 0) {
            const newDs = createDatasetFromRaw(
              `custom-${Date.now()}`,
              file.name.replace(/\.[^/.]+$/, ''),
              'Custom',
              `User dataset uploaded from ${file.name} with ${rawArray.length} records.`,
              rawArray
            );
            onAddDataset(newDs);
            showFeedback(`Successfully ingested JSON file "${file.name}" (${rawArray.length} records).`);
          }
        } catch (err: any) {
          alert(`Failed to parse JSON file: ${err.message}`);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsText(file);
      return;
    }

    // Parse CSV
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          const newDs = createDatasetFromRaw(
            `custom-${Date.now()}`,
            file.name.replace(/\.[^/.]+$/, ''),
            'Custom',
            `User dataset uploaded from ${file.name} with ${results.data.length} records.`,
            results.data as Record<string, any>[]
          );
          onAddDataset(newDs);
          showFeedback(`Successfully ingested "${file.name}" with ${results.data.length} records!`);
        } else {
          alert('The uploaded file was empty or could not be parsed.');
        }
        setIsProcessing(false);
      },
      error: (err) => {
        alert(`Failed to parse CSV: ${err.message}`);
        setIsProcessing(false);
      },
    });

    // Reset input
    if (event.target) {
      event.target.value = '';
    }
  };

  // Handle Drag and Drop
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          const newDs = createDatasetFromRaw(
            `custom-${Date.now()}`,
            file.name.replace(/\.[^/.]+$/, ''),
            'Custom',
            `User dataset dropped from ${file.name} with ${results.data.length} records.`,
            results.data as Record<string, any>[]
          );
          onAddDataset(newDs);
          showFeedback(`Successfully ingested "${file.name}" with ${results.data.length} records!`);
        }
        setIsProcessing(false);
      },
      error: (err) => {
        alert(`Failed to parse CSV: ${err.message}`);
        setIsProcessing(false);
      },
    });
  };

  // Process Pasted Text
  const handleProcessPastedText = () => {
    if (!pastedContent.trim()) {
      setPasteError('Please paste your CSV or JSON data.');
      return;
    }
    setPasteError(null);
    setIsProcessing(true);

    try {
      // Check if it's JSON
      if (pastedContent.trim().startsWith('[') || pastedContent.trim().startsWith('{')) {
        const parsed = JSON.parse(pastedContent);
        const rows = Array.isArray(parsed) ? parsed : (parsed.data || [parsed]);
        if (rows.length > 0) {
          const newDs = createDatasetFromRaw(
            `custom-${Date.now()}`,
            pasteDataName || 'Pasted Dataset',
            'Custom',
            `User dataset ingested via text paste (${rows.length} records).`,
            rows
          );
          onAddDataset(newDs);
          setIsPasteModalOpen(false);
          setPastedContent('');
          showFeedback(`Successfully ingested pasted JSON dataset with ${rows.length} records!`);
          setIsProcessing(false);
          return;
        }
      }

      // Try CSV parse
      Papa.parse(pastedContent, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            const newDs = createDatasetFromRaw(
              `custom-${Date.now()}`,
              pasteDataName || 'Pasted CSV Dataset',
              'Custom',
              `User dataset ingested via CSV paste (${results.data.length} records).`,
              results.data as Record<string, any>[]
            );
            onAddDataset(newDs);
            setIsPasteModalOpen(false);
            setPastedContent('');
            showFeedback(`Successfully ingested pasted CSV with ${results.data.length} records!`);
          } else {
            setPasteError('Could not find valid rows in the pasted CSV text.');
          }
          setIsProcessing(false);
        },
        error: (err) => {
          setPasteError(`CSV Parse Error: ${err.message}`);
          setIsProcessing(false);
        },
      });
    } catch (err: any) {
      setPasteError(`Parse Error: ${err.message}`);
      setIsProcessing(false);
    }
  };

  // 1. One-Click Automated Hygiene Cleaning Protocol via Server-Side R API
  const handleOneClickAutoClean = async () => {
    if (!activeDataset) return;
    setIsProcessing(true);

    try {
      // Call dedicated Server-Side R Computation Engine
      const rCleanResponse = await executeRCleaningAPI({
        datasetName: activeDataset.name,
        rawData: activeDataset.rawData && activeDataset.rawData.length > 0 ? activeDataset.rawData : activeDataset.cleanedData,
        imputeStrategy: 'median',
        handleOutliers: true,
        outlierThresholdIQR: 1.5,
        deduplicate: true
      });

      if (rCleanResponse.success && rCleanResponse.cleanedData.length > 0) {
        const updated: Dataset = {
          ...activeDataset,
          cleanedData: rCleanResponse.cleanedData,
          columns: rCleanResponse.columns.length ? rCleanResponse.columns : activeDataset.columns,
          qualityReport: rCleanResponse.qualityReport,
          hygieneLogs: [
            {
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              action: `R Server Master Hygiene (${rCleanResponse.executionTimeMs}ms)`,
              details: `Executed R dplyr::distinct() deduplication, tidyr median imputation, and Tukey 1.5×IQR outlier capping on server.`,
              impact: `Quality Score elevated to ${rCleanResponse.qualityReport.score}/100 (${rCleanResponse.qualityReport.grade})`,
            },
            ...activeDataset.hygieneLogs,
          ],
          updatedAt: new Date().toISOString()
        };

        onUpdateDataset(updated);
        showFeedback(`⚡ R Engine: Hygiene pipeline executed successfully on server in ${rCleanResponse.executionTimeMs}ms! Quality score: ${rCleanResponse.qualityReport.score}/100`);
      } else {
        throw new Error('R Engine returned no cleaned records');
      }
    } catch (error: any) {
      console.warn('Fallback to local hygiene calculation:', error);
      let workingRows = JSON.parse(JSON.stringify(activeDataset.cleanedData)) as Record<string, any>[];
      
      // Step A: Remove duplicates
      const initialCount = workingRows.length;
      const seen = new Set<string>();
      workingRows = workingRows.filter((r) => {
        const s = JSON.stringify(r);
        if (seen.has(s)) return false;
        seen.add(s);
        return true;
      });
      const dupesRemoved = initialCount - workingRows.length;

      // Step B: Impute missing numerical with column median
      let imputedCount = 0;
      activeDataset.columns.forEach((col) => {
        if (col.type === 'number') {
          const validVals = workingRows.map((r) => Number(r[col.name])).filter((v) => !isNaN(v) && v !== null);
          if (validVals.length > 0) {
            validVals.sort((a, b) => a - b);
            const medianVal = validVals[Math.floor(validVals.length / 2)];
            workingRows.forEach((r) => {
              if (r[col.name] === null || r[col.name] === undefined || isNaN(Number(r[col.name]))) {
                r[col.name] = medianVal;
                imputedCount++;
              }
            });
          }
        }
      });

      // Update dataset
      const updated = createDatasetFromRaw(
        activeDataset.id,
        activeDataset.name,
        activeDataset.category,
        activeDataset.description,
        workingRows
      );

      updated.hygieneLogs = [
        {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'Automated 1-Click Master Hygiene',
          details: `Purged ${dupesRemoved} duplicate rows, imputed ${imputedCount} null values via median.`,
          impact: `Quality Score: ${updated.qualityReport.score}/100`,
        },
        ...activeDataset.hygieneLogs,
      ];

      onUpdateDataset(updated);
      showFeedback('Data Hygiene complete: Dataset normalized and quality score maximized!');
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Imputation Action
  const handleExecuteImputation = () => {
    if (!activeDataset) return;
    let workingRows = JSON.parse(JSON.stringify(activeDataset.cleanedData)) as Record<string, any>[];
    let imputedCount = 0;

    if (imputationMethod === 'drop') {
      const before = workingRows.length;
      workingRows = workingRows.filter((r) => {
        if (imputationTargetCol === 'all') {
          return Object.values(r).every((v) => v !== null && v !== undefined && v !== '');
        } else {
          return r[imputationTargetCol] !== null && r[imputationTargetCol] !== undefined && r[imputationTargetCol] !== '';
        }
      });
      imputedCount = before - workingRows.length;
    } else {
      const targetCols = imputationTargetCol === 'all' 
        ? activeDataset.columns.filter((c) => c.type === 'number').map((c) => c.name) 
        : [imputationTargetCol];

      targetCols.forEach((colName) => {
        const col = activeDataset.columns.find((c) => c.name === colName);
        if (!col) return;

        let fillValue: any = 0;
        if (imputationMethod === 'mean') fillValue = col.mean || 0;
        else if (imputationMethod === 'median') fillValue = col.median || 0;
        else if (imputationMethod === 'mode') fillValue = col.sampleValues[0] || 0;

        let lastVal = fillValue;
        workingRows.forEach((r) => {
          if (r[colName] === null || r[colName] === undefined || r[colName] === '') {
            r[colName] = imputationMethod === 'ffill' ? lastVal : fillValue;
            imputedCount++;
          } else {
            lastVal = r[colName];
          }
        });
      });
    }

    const updated = createDatasetFromRaw(
      activeDataset.id,
      activeDataset.name,
      activeDataset.category,
      activeDataset.description,
      workingRows
    );

    updated.hygieneLogs = [
      {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: `Imputation (${imputationMethod.toUpperCase()})`,
        details: `Applied ${imputationMethod} imputation to column(s): "${imputationTargetCol}". Processed ${imputedCount} cells.`,
        impact: `Quality Completeness now at ${updated.qualityReport.completeness}%`,
      },
      ...activeDataset.hygieneLogs,
    ];

    onUpdateDataset(updated);
    showFeedback(`Imputation completed on ${imputedCount} record values.`);
  };

  // 3. Outlier Handler
  const handleExecuteOutlierFilter = () => {
    if (!activeDataset) return;
    let workingRows = JSON.parse(JSON.stringify(activeDataset.cleanedData)) as Record<string, any>[];
    let affected = 0;

    activeDataset.columns.forEach((col) => {
      if (col.type === 'number' && col.q1 !== undefined && col.q3 !== undefined) {
        const iqr = col.q3 - col.q1;
        const lower = col.q1 - 1.5 * iqr;
        const upper = col.q3 + 1.5 * iqr;

        if (outlierAction === 'trim') {
          const before = workingRows.length;
          workingRows = workingRows.filter((r) => {
            const v = Number(r[col.name]);
            return isNaN(v) || (v >= lower && v <= upper);
          });
          affected += before - workingRows.length;
        } else {
          workingRows.forEach((r) => {
            const v = Number(r[col.name]);
            if (!isNaN(v)) {
              if (v < lower) {
                r[col.name] = lower;
                affected++;
              } else if (v > upper) {
                r[col.name] = upper;
                affected++;
              }
            }
          });
        }
      }
    });

    const updated = createDatasetFromRaw(
      activeDataset.id,
      activeDataset.name,
      activeDataset.category,
      activeDataset.description,
      workingRows
    );

    updated.hygieneLogs = [
      {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: `Outlier Treatment (${outlierAction === 'trim' ? '1.5×IQR Trim' : 'IQR Boundary Capping'})`,
        details: `Handled ${affected} statistical outlier value(s) across all numeric dimensions.`,
        impact: `Outlier ratio stabilized to ${updated.qualityReport.outlierRatio}%`,
      },
      ...activeDataset.hygieneLogs,
    ];

    onUpdateDataset(updated);
    showFeedback(`Outlier filtering applied (${affected} data points addressed).`);
  };

  // 4. Duplicate Removal
  const handleRemoveDuplicates = () => {
    if (!activeDataset) return;
    const before = activeDataset.cleanedData.length;
    const seen = new Set<string>();
    const cleaned = activeDataset.cleanedData.filter((r) => {
      const s = JSON.stringify(r);
      if (seen.has(s)) return false;
      seen.add(s);
      return true;
    });
    const removed = before - cleaned.length;

    const updated = createDatasetFromRaw(
      activeDataset.id,
      activeDataset.name,
      activeDataset.category,
      activeDataset.description,
      cleaned
    );

    updated.hygieneLogs = [
      {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'Deduplication',
        details: `Removed ${removed} redundant duplicate record(s).`,
        impact: `Dataset uniqueness updated to ${updated.qualityReport.uniqueness}%`,
      },
      ...activeDataset.hygieneLogs,
    ];

    onUpdateDataset(updated);
    showFeedback(`Deduplication finished: ${removed} duplicate rows removed.`);
  };

  // 5. Reset to Raw Ingestion State
  const handleResetToRaw = () => {
    if (!activeDataset) return;
    const updated = createDatasetFromRaw(
      activeDataset.id,
      activeDataset.name,
      activeDataset.category,
      activeDataset.description,
      activeDataset.rawData
    );
    updated.hygieneLogs = [
      {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'Reset to Raw State',
        details: 'Reverted all data cleaning modifications back to the original ingested format.',
        impact: `Reset score: ${updated.qualityReport.score}/100`,
      },
      ...activeDataset.hygieneLogs,
    ];
    onUpdateDataset(updated);
    showFeedback('Dataset reverted to initial raw ingestion baseline.');
  };

  // 6. CSV Export of Cleaned Data
  const handleExportCSV = () => {
    if (!activeDataset) return;
    const csvString = Papa.unparse(activeDataset.cleanedData);
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${activeDataset.name.toLowerCase().replace(/\s+/g, '_')}_cleaned.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Data Table Filtering & Sorting
  const filteredRows = (activeDataset?.cleanedData || []).filter((row) => {
    if (!searchTerm) return true;
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const sortedRows = [...filteredRows].sort((a, b) => {
    if (!sortCol) return 0;
    const valA = a[sortCol];
    const valB = b[sortCol];
    if (valA === valB) return 0;
    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortAsc ? valA - valB : valB - valA;
    }
    return sortAsc
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const paginatedRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (colName: string) => {
    if (sortCol === colName) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(colName);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      
      {/* Hidden file input for manual select */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".csv,.txt,.json"
        className="hidden"
      />

      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Phase 01 • Data Ingestion & Hygiene Architecture</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Data Hub & Automated Cleaning Studio
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Ingest real datasets (CSV, JSON), run schema typing, apply mathematical data hygiene, and prepare clean vectors.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-upload-file-trigger"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#187594] hover:bg-[#135e77] text-white font-bold text-xs transition-colors shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File (CSV/JSON)</span>
          </button>
          
          <button
            id="btn-open-paste-modal"
            onClick={() => setIsPasteModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors shadow-xs"
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-slate-500" />
            <span>Paste Data</span>
          </button>

          {activeDataset && (
            <button
              id="btn-export-cleaned-csv"
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 font-bold text-xs transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Clean CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{actionSuccessMsg}</span>
          </div>
          <button onClick={() => setActionSuccessMsg(null)} className="text-emerald-700 hover:underline font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* MODAL: Paste CSV / JSON directly */}
      {isPasteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base font-display">
                <ClipboardPaste className="w-5 h-5 text-[#187594]" />
                <span>Paste Raw CSV or JSON Data</span>
              </div>
              <button 
                onClick={() => setIsPasteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Dataset Name:</label>
              <input
                type="text"
                value={pasteDataName}
                onChange={(e) => setPasteDataName(e.target.value)}
                placeholder="e.g., Regional Sales 2026"
                className="w-full text-xs font-medium px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#187594]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Paste CSV with headers or JSON array of objects:</label>
              <textarea
                value={pastedContent}
                onChange={(e) => setPastedContent(e.target.value)}
                placeholder={`Date,Region,Category,Sales,Profit\n2026-01-01,North America,Software,15200,4200\n2026-01-02,Europe,Hardware,9400,1850`}
                rows={8}
                className="w-full text-xs font-mono p-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#187594]"
              />
            </div>

            {pasteError && (
              <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                {pasteError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsPasteModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessPastedText}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#187594] hover:bg-[#135e77] text-white font-bold text-xs disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{isProcessing ? 'Parsing...' : 'Parse & Ingest Dataset'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATE 1: If NO dataset is uploaded yet */}
      {!activeDataset ? (
        <div className="space-y-6">
          
          {/* Main Upload Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="p-10 sm:p-14 rounded-3xl border-2 border-dashed border-sky-300 bg-gradient-to-b from-sky-50/60 to-white text-center cursor-pointer hover:border-[#187594] hover:bg-sky-50/80 transition-all shadow-xs group"
          >
            <div className="w-16 h-16 rounded-2xl bg-white border border-sky-200 text-[#187594] flex items-center justify-center mx-auto shadow-md group-hover:scale-105 transition-transform mb-4">
              <Upload className="w-8 h-8" />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display">
              Upload Your Dataset to Begin
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              Drag and drop your real enterprise dataset here, or click to browse. Supports <strong>CSV</strong>, <strong>JSON</strong>, and <strong>TXT</strong>.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
              <span className="px-3 py-1 rounded-full bg-white text-[#187594] border border-sky-200 text-xs font-semibold shadow-2xs">
                Zero fake data
              </span>
              <span className="px-3 py-1 rounded-full bg-white text-slate-700 border border-slate-200 text-xs font-semibold shadow-2xs">
                Automated Schema Detection
              </span>
              <span className="px-3 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200 text-xs font-semibold shadow-2xs">
                1.5×IQR Outlier & Imputation Engine
              </span>
            </div>
          </div>

          {/* Quick Paste Callout */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <ClipboardPaste className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Have data in your clipboard?</h4>
                <p className="text-xs text-slate-500">Paste raw CSV text rows or JSON directly to start instant statistical analysis.</p>
              </div>
            </div>
            <button
              onClick={() => setIsPasteModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs whitespace-nowrap shadow-xs"
            >
              Open Paste Dialog
            </button>
          </div>

        </div>
      ) : (
        /* STATE 2: Dataset is LOADED - Full Cleaning Studio */
        <div className="space-y-8">
          
          {/* Active Dataset Overview Ribbon */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#187594] text-white flex items-center justify-center font-bold">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 font-display">{activeDataset.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-[#187594]">
                    {activeDataset.category}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeDataset.cleanedData.length} records • {activeDataset.columns.length} dimensions ({activeDataset.numericColumns.length} numeric, {activeDataset.categoricalColumns.length} categorical)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5 text-slate-500" />
                <span>Upload Another File</span>
              </button>
              <button
                onClick={handleResetToRaw}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium text-xs border border-slate-200 transition-colors"
                title="Revert all cleaning changes back to original file"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Raw</span>
              </button>
            </div>
          </div>

          {/* 1. Quality Health Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Score Card */}
            <div className="lg:col-span-1 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quality Health Index</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    activeDataset.qualityReport.score >= 90
                      ? 'bg-emerald-100 text-emerald-800'
                      : activeDataset.qualityReport.score >= 75
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    Grade {activeDataset.qualityReport.grade}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-slate-900 font-display">
                    {activeDataset.qualityReport.score}
                  </span>
                  <span className="text-sm font-semibold text-slate-400">/ 100</span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 mt-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      activeDataset.qualityReport.score >= 90
                        ? 'bg-emerald-500'
                        : activeDataset.qualityReport.score >= 75
                        ? 'bg-[#187594]'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${activeDataset.qualityReport.score}%` }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Completeness:</span>
                  <strong className="text-slate-900">{activeDataset.qualityReport.completeness}%</strong>
                </div>
                <div className="flex justify-between">
                  <span>Uniqueness:</span>
                  <strong className="text-slate-900">{activeDataset.qualityReport.uniqueness}%</strong>
                </div>
                <div className="flex justify-between">
                  <span>Consistency:</span>
                  <strong className="text-slate-900">{activeDataset.qualityReport.consistency}%</strong>
                </div>
                <div className="flex justify-between">
                  <span>Outlier Ratio:</span>
                  <strong className="text-amber-700">{activeDataset.qualityReport.outlierRatio}%</strong>
                </div>
              </div>
            </div>

            {/* Cleaning Actions Grid */}
            <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#187594]" />
                    <span>Automated Hygiene & Transformation Protocols</span>
                  </h3>
                  <p className="text-xs text-slate-500">Apply algorithmic transformations to maximize dataset integrity</p>
                </div>

                <button
                  id="btn-master-auto-clean"
                  onClick={handleOneClickAutoClean}
                  disabled={isProcessing}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#187594] to-[#135e77] text-white font-bold text-xs hover:opacity-95 shadow-md transition-all self-start sm:self-auto"
                >
                  <ShieldCheck className="w-4 h-4 text-sky-200" />
                  <span>1-Click Master Hygiene</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* 1. Missing Value Imputation */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Missing Imputation</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 text-[#187594]">
                      {activeDataset.qualityReport.totalMissingCells} nulls
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <label className="text-[11px] text-slate-500 font-semibold block mb-0.5">Method:</label>
                      <select
                        value={imputationMethod}
                        onChange={(e) => setImputationMethod(e.target.value as any)}
                        className="w-full bg-white text-slate-800 text-xs p-1.5 rounded-lg border border-slate-200 font-medium"
                      >
                        <option value="median">Median Imputation (Robust)</option>
                        <option value="mean">Mean Imputation</option>
                        <option value="mode">Mode (Most Frequent)</option>
                        <option value="ffill">Forward Fill</option>
                        <option value="drop">Drop Incomplete Rows</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-500 font-semibold block mb-0.5">Target Dimension:</label>
                      <select
                        value={imputationTargetCol}
                        onChange={(e) => setImputationTargetCol(e.target.value)}
                        className="w-full bg-white text-slate-800 text-xs p-1.5 rounded-lg border border-slate-200 font-medium"
                      >
                        <option value="all">All Numeric Fields</option>
                        {activeDataset.columns.map((c) => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={handleExecuteImputation}
                      className="w-full py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-[#187594] font-bold text-xs transition-colors mt-1"
                    >
                      Execute Imputation
                    </button>
                  </div>
                </div>

                {/* 2. Outlier Management */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">1.5×IQR Outlier Control</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                      {activeDataset.qualityReport.totalOutliers} outliers
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <label className="text-[11px] text-slate-500 font-semibold block mb-0.5">Algorithm:</label>
                      <div className="text-[11px] font-mono text-slate-600 bg-white p-1.5 rounded border border-slate-200">
                        Q1 - 1.5·IQR ≤ x ≤ Q3 + 1.5·IQR
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-500 font-semibold block mb-0.5">Action:</label>
                      <select
                        value={outlierAction}
                        onChange={(e) => setOutlierAction(e.target.value as any)}
                        className="w-full bg-white text-slate-800 text-xs p-1.5 rounded-lg border border-slate-200 font-medium"
                      >
                        <option value="trim">Trim (Filter Spurious Outliers)</option>
                        <option value="cap">Cap (Clamp to IQR Bounds)</option>
                      </select>
                    </div>

                    <button
                      onClick={handleExecuteOutlierFilter}
                      className="w-full py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs transition-colors mt-1"
                    >
                      Apply Outlier Filter
                    </button>
                  </div>
                </div>

                {/* 3. Deduplication */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Deduplication</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {activeDataset.qualityReport.duplicateRows} dupes
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    Identifies identical rows across all dimensions and keeps the primary instance.
                  </p>

                  <button
                    onClick={handleRemoveDuplicates}
                    className="w-full py-2 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-xs transition-colors mt-2"
                  >
                    Purge Duplicate Rows
                  </button>
                </div>

              </div>
            </div>

          </div>

          {/* 2. Interactive Data Table View */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#187594]" />
                <h3 className="text-base font-bold text-slate-900 font-display">Cleaned Dataset Table</h3>
                <span className="text-xs text-slate-400 font-normal">({sortedRows.length} matches)</span>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  placeholder="Search table values..."
                  className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#187594]"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Scrollable Table Content */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 max-w-full">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  <tr>
                    <th className="py-2.5 px-3 text-[11px] text-slate-400 font-mono w-10">#</th>
                    {activeDataset.columns.map((col) => (
                      <th
                        key={col.name}
                        onClick={() => handleSort(col.name)}
                        className="py-2.5 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer select-none whitespace-nowrap"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{col.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono font-normal">({col.type})</span>
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-sky-50/40 transition-colors">
                      <td className="py-2 px-3 text-[11px] text-slate-400 font-mono">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      {activeDataset.columns.map((col) => {
                        const val = row[col.name];
                        return (
                          <td key={col.name} className="py-2 px-3 text-slate-800 whitespace-nowrap">
                            {val === null || val === undefined ? (
                              <span className="text-[10px] font-mono text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">NULL</span>
                            ) : typeof val === 'number' ? (
                              val.toLocaleString()
                            ) : (
                              String(val)
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
              <span>Showing {Math.min(sortedRows.length, (currentPage - 1) * pageSize + 1)} to {Math.min(sortedRows.length, currentPage * pageSize)} of {sortedRows.length} records</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-bold"
                >
                  Prev
                </button>
                <span className="px-2 font-mono">Page {currentPage} of {totalPages}</span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-bold"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* 3. Column Metadata & Statistical Breakdown */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
              <Layers className="w-4 h-4 text-[#187594]" />
              <span>Dimension Schema & Univariate Metrics</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeDataset.columns.map((col) => (
                <div key={col.name} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{col.name}</span>
                    <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-white text-[#187594] border border-slate-200">
                      {col.type}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600 pt-1">
                    <div>Nulls: <strong className="text-slate-800">{col.nullCount}</strong></div>
                    <div>Uniques: <strong className="text-slate-800">{col.uniqueCount}</strong></div>
                    {col.type === 'number' && (
                      <>
                        <div>Min: <strong className="text-slate-800">{col.min}</strong></div>
                        <div>Max: <strong className="text-slate-800">{col.max}</strong></div>
                        <div>Mean: <strong className="text-slate-800">{col.mean?.toLocaleString()}</strong></div>
                        <div>Median: <strong className="text-slate-800">{col.median?.toLocaleString()}</strong></div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Data Hygiene Audit Logs */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>Data Hygiene Audit Trail</span>
            </h3>

            <div className="divide-y divide-slate-100 text-xs">
              {activeDataset.hygieneLogs.map((log, idx) => (
                <div key={idx} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400">{log.timestamp}</span>
                    <strong className="text-slate-800 font-semibold">{log.action}:</strong>
                    <span className="text-slate-600">{log.details}</span>
                  </div>
                  <span className="text-emerald-700 font-medium text-[11px] self-start sm:self-auto bg-emerald-50 px-2 py-0.5 rounded">
                    {log.impact}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
