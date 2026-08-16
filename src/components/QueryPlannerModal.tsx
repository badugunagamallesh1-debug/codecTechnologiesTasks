import React, { useState, useEffect } from 'react';
import {
  X,
  Activity,
  Database,
  Cpu,
  Layers,
  Zap,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BarChart3,
  Search,
  Sliders,
} from 'lucide-react';
import { FilterState, IndexStats, QueryExecutionPlan } from '../types/catalog';
import { api } from '../services/api';

interface QueryPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: QueryExecutionPlan | null;
  activeFilters: FilterState;
}

export const QueryPlannerModal: React.FC<QueryPlannerModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  activeFilters,
}) => {
  const [activeTab, setActiveTab] = useState<'plan' | 'indexes'>('plan');
  const [indexStats, setIndexStats] = useState<IndexStats[]>([]);
  const [catalogSize, setCatalogSize] = useState<number>(0);
  const [isLoadingIndexes, setIsLoadingIndexes] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoadingIndexes(true);
      api
        .getIndexMetrics()
        .then((res) => {
          setIndexStats(res.indexes);
          setCatalogSize(res.catalogSize);
        })
        .catch(console.error)
        .finally(() => setIsLoadingIndexes(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getScanBadgeStyle = (scanType?: string) => {
    switch (scanType) {
      case 'INDEX_SEEK':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'FULLTEXT_INDEX':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'INDEX_SCAN':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-300';
    }
  };

  return (
    <div
      id="query-planner-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="query-planner-modal"
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200 relative my-8 flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
              <Activity className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900">
                  Backend Query Planner & Index Engine
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  EXPLAIN ANALYZE
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Live performance diagnostics, execution metrics, and secondary index structures.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-slate-50/30">
          <button
            onClick={() => setActiveTab('plan')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'plan'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Active Query Execution Plan</span>
          </button>
          <button
            onClick={() => setActiveTab('indexes')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'indexes'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Database Index Registry ({indexStats.length})</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {activeTab === 'plan' && currentPlan && (
            <div className="space-y-6">
              {/* Top Banner KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Scan Strategy
                  </span>
                  <div className="mt-1">
                    <span
                      className={`inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg border ${getScanBadgeStyle(
                        currentPlan.scanType
                      )}`}
                    >
                      {currentPlan.scanType}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Execution Time
                  </span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-black text-slate-900">
                      {currentPlan.executionTimeMs.toFixed(2)}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">ms</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Docs Examined / Matched
                  </span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-black text-indigo-600">
                      {currentPlan.documentsMatched}
                    </span>
                    <span className="text-xs text-slate-400">/ {currentPlan.documentsExamined}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Scan Efficiency
                  </span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span
                      className={`text-xl font-black ${
                        currentPlan.efficiencyPercentage >= 80
                          ? 'text-emerald-600'
                          : currentPlan.efficiencyPercentage >= 40
                          ? 'text-amber-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {currentPlan.efficiencyPercentage}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Execution Summary Breakdown */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 font-mono text-xs shadow-md">
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-white">Engine Execution Trace</span>
                  </div>
                  <span className="text-[11px]">Server Mode: IN_MEMORY_INDEXED</span>
                </div>

                <p className="text-emerald-300 font-semibold">{currentPlan.querySummary}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-[11px]">
                  <div className="p-2 rounded-lg bg-slate-800/80">
                    <span className="text-slate-400 block">1. Index Seek / Inverted Map:</span>
                    <span className="text-white font-bold">{currentPlan.indexLookupTimeMs} ms</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/80">
                    <span className="text-slate-400 block">2. Document Predicate Filter:</span>
                    <span className="text-white font-bold">{currentPlan.filterTimeMs} ms</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/80">
                    <span className="text-slate-400 block">3. Multi-Key Ranking & Sort:</span>
                    <span className="text-white font-bold">{currentPlan.sortTimeMs} ms</span>
                  </div>
                </div>
              </div>

              {/* Active Query Parameters */}
              <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Active Query Filter Payload
                </h4>
                <pre className="p-3 bg-slate-50 rounded-xl text-[11px] font-mono text-slate-800 overflow-x-auto">
                  {JSON.stringify(activeFilters, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'indexes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  Registered Secondary & Compound Index Trees ({catalogSize} items indexed)
                </span>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {indexStats.map((idx) => (
                  <div key={idx.name} className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {idx.name}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {idx.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{idx.description}</p>
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase">
                          Indexed Fields:
                        </span>
                        {idx.fields.map((f) => (
                          <span
                            key={f}
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-lg font-black text-slate-900 block font-mono">
                        {idx.entriesCount.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400">active entries</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
