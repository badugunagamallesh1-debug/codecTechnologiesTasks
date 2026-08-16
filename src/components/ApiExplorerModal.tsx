import React, { useState } from 'react';
import {
  X,
  Terminal,
  Play,
  Copy,
  Check,
  Send,
  Code,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';

interface ApiExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EndpointPreset {
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  body?: string;
  description: string;
}

const PRESETS: EndpointPreset[] = [
  {
    name: 'List Products (Filtered & Sorted)',
    method: 'GET',
    endpoint: '/api/products?categoryId=cat_laptops&minPrice=1500&sort=price_asc',
    description: 'Retrieves paginated products under Laptops with price filter and execution plan.',
  },
  {
    name: 'Full-Text Token Search',
    method: 'GET',
    endpoint: '/api/products?search=titanium+waterproof&limit=6',
    description: 'Queries inverted full-text index with multi-token ranking and score breakdown.',
  },
  {
    name: 'Get Category Hierarchy Tree',
    method: 'GET',
    endpoint: '/api/categories/tree',
    description: 'Returns recursive tree of categories, subcategories, and dynamic attribute schemas.',
  },
  {
    name: 'Get Dynamic Facets',
    method: 'GET',
    endpoint: '/api/facets?categoryId=cat_electronics',
    description: 'Aggregates brand counts, price bounds, ratings, and category spec distributions.',
  },
  {
    name: 'Explain Query Execution Plan',
    method: 'GET',
    endpoint: '/api/explain?search=macbook&sort=relevance',
    description: 'Detailed EXPLAIN plan showing scan type, index used, and latency trace.',
  },
  {
    name: 'Get Single Product',
    method: 'GET',
    endpoint: '/api/products/macbook-pro-16-m4-max-64gb-2tb',
    description: 'Fetches product by SEO slug or direct ID.',
  },
  {
    name: 'Create Product (REST Mutation)',
    method: 'POST',
    endpoint: '/api/products',
    body: JSON.stringify(
      {
        title: 'Developer Mechanical Keyboard RGB',
        sku: 'DEV-KB-RGB-01',
        brand: 'Keychron',
        categoryId: 'cat_electronics',
        price: 189,
        stock: 30,
        description: 'Hot-swappable wireless mechanical keyboard with Gateron Oil King linear switches.',
        images: [
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
        ],
        tags: ['keyboard', 'developer', 'mechanical', 'rgb'],
        specs: {
          connectivity: 'Wireless Bluetooth + 2.4G',
          switches: 'Gateron Oil King Linear',
        },
      },
      null,
      2
    ),
    description: 'Validates payload with Zod and synchronizes secondary indexes in real time.',
  },
];

export const ApiExplorerModal: React.FC<ApiExplorerModalProps> = ({ isOpen, onClose }) => {
  const [selectedMethod, setSelectedMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [endpoint, setEndpoint] = useState('/api/products?limit=5');
  const [requestBody, setRequestBody] = useState('');
  const [responseOutput, setResponseOutput] = useState<any>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleSelectPreset = (preset: EndpointPreset) => {
    setSelectedMethod(preset.method);
    setEndpoint(preset.endpoint);
    setRequestBody(preset.body || '');
  };

  const handleExecute = async () => {
    setIsLoading(true);
    try {
      const res = await api.executeRawRequest(
        selectedMethod,
        endpoint,
        requestBody || undefined
      );
      setResponseStatus(res.status);
      setResponseHeaders(res.headers);
      setResponseOutput(res.data);
      setLatencyMs(res.durationMs);
    } catch (err: any) {
      setResponseStatus(500);
      setResponseOutput({ error: err.message || 'Request failed' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (responseOutput) {
      navigator.clipboard.writeText(JSON.stringify(responseOutput, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      id="api-explorer-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="api-explorer-modal"
        className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl overflow-hidden border border-slate-200 relative my-8 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
              <Terminal className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900">
                  RESTful API Sandbox & Live Tester
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono">
                  REST / JSON
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Execute live HTTP requests against modular Express.js controllers and validation middleware.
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

        <div className="grid grid-cols-1 lg:grid-cols-3 flex-1 overflow-hidden">
          {/* Left Panel: Presets */}
          <div className="p-4 bg-slate-50/70 border-r border-slate-200 overflow-y-auto custom-scrollbar space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
              Endpoint Presets
            </span>

            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectPreset(p)}
                className="w-full text-left p-3 rounded-xl hover:bg-white hover:shadow-xs border border-transparent hover:border-slate-200 transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                      p.method === 'GET'
                        ? 'bg-blue-100 text-blue-700'
                        : p.method === 'POST'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {p.method}
                  </span>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">
                    {p.name}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {p.description}
                </p>
              </button>
            ))}
          </div>

          {/* Right 2 Columns: Request Builder & Live Response Output */}
          <div className="lg:col-span-2 p-6 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
            {/* Request Bar */}
            <div className="flex items-center gap-2">
              <select
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value as any)}
                className="px-3 py-2 text-xs font-bold bg-slate-100 border border-slate-300 rounded-xl focus:outline-hidden"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>

              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-900"
              />

              <button
                id="btn-execute-api-call"
                onClick={handleExecute}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl shadow-xs transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isLoading ? 'Running...' : 'Send'}</span>
              </button>
            </div>

            {/* Request Body (for POST / PUT) */}
            {(selectedMethod === 'POST' || selectedMethod === 'PUT') && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">JSON Request Body</label>
                <textarea
                  rows={5}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full p-3 font-mono text-xs bg-slate-900 text-emerald-400 rounded-xl focus:outline-hidden"
                  placeholder='{"title": "..."}'
                />
              </div>
            )}

            {/* Response Section */}
            <div className="flex-1 flex flex-col gap-2 min-h-64">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    HTTP Response
                  </span>
                  {responseStatus !== null && (
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full font-mono ${
                        responseStatus >= 200 && responseStatus < 300
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      Status: {responseStatus}
                    </span>
                  )}
                  {latencyMs !== null && (
                    <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {latencyMs} ms
                    </span>
                  )}
                </div>

                {responseOutput && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex-1 bg-slate-900 rounded-2xl p-4 overflow-y-auto max-h-96 text-emerald-400 font-mono text-xs custom-scrollbar">
                {responseOutput ? (
                  <pre>{JSON.stringify(responseOutput, null, 2)}</pre>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-500 italic py-12">
                    Click &quot;Send&quot; or choose a preset to inspect live API output.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
