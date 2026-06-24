import React, { useState, useEffect } from 'react';
import { 
  Network, 
  Copy, 
  Check, 
  RotateCcw, 
  Play, 
  Sparkles, 
  AlertCircle, 
  ShieldAlert, 
  CheckCircle2, 
  Layers,
  ChevronRight,
  GitFork,
  HelpCircle,
  FileJson
} from 'lucide-react';
import TreeView from './components/TreeView';

// Default API URL (development)
// We will look for process.env.VITE_API_URL or default to localhost:5000
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/bfhl';

export default function App() {
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('hierarchies');
  const [copied, setCopied] = useState(false);

  // Toast Notification State
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });

  const showToast = (message, type = 'success') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  // Handle Preset Sample Data Loading
  const loadSampleData = () => {
    const sample = [
      "// Trees",
      "A->B",
      "A->C",
      "B->D",
      "E->F",
      "// Cycles",
      "X->Y",
      "Y->Z",
      "Z->X",
      "// Duplicates & Multi-parent",
      "A->B",
      "W->D",
      "// Invalid entries",
      "invalid_edge",
      "1->2",
      "A->A"
    ].join('\n');
    setInputVal(sample);
    showToast('Loaded sample data preset', 'info');
  };

  // Reset State
  const handleReset = () => {
    setInputVal('');
    setResult(null);
    setError(null);
    showToast('Dashboard reset completed', 'info');
  };

  // Copy API Response to Clipboard
  const handleCopyJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2))
      .then(() => {
        setCopied(true);
        showToast('JSON copied to clipboard!', 'success');
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        showToast('Failed to copy JSON', 'error');
      });
  };

  // Process and Submit Node Input
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // 1. Client-Side Parsing & Validation
    const cleanLines = inputVal
      .split(/[,\n]/)
      .map(line => line.trim())
      .filter(line => line.length > 0 && !line.startsWith('//'));

    if (cleanLines.length === 0) {
      showToast('Please enter at least one node edge link (e.g. A->B)', 'error');
      setError('Input cannot be empty. Please enter edges or load sample data.');
      return;
    }

    setLoading(true);
    showToast('Processing graph data...', 'info');

    try {
      // 2. API Call
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: cleanLines }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred');
      }

      setResult(data);
      showToast('Graph processed successfully!', 'success');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to connect to the backend server.');
      showToast(err.message || 'Failed to connect to server', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 bg-grid-pattern py-8 px-4 sm:px-6 lg:px-8 z-0">
      
      {/* Decorative Blur Orbs */}
      <div className="w-80 h-80 sm:w-96 sm:h-96 bg-purple-600/10 blur-[100px] rounded-full absolute -top-20 -left-20 animate-pulse-slow -z-10 pointer-events-none" />
      <div className="w-80 h-80 sm:w-96 sm:h-96 bg-indigo-600/10 blur-[100px] rounded-full absolute bottom-10 right-10 animate-pulse-slow-reverse -z-10 pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Toast Notification */}
        {toast.visible && (
          <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border shadow-xl transition-all duration-300 transform translate-y-0 glass-panel-glow ${
            toast.type === 'success' ? 'text-green-300 border-green-500/20 bg-green-500/5' :
            toast.type === 'error' ? 'text-rose-300 border-rose-500/20 bg-rose-500/5' :
            'text-blue-300 border-blue-500/20 bg-blue-500/5'
          }`}>
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-400" />}
            {toast.type === 'error' && <ShieldAlert className="w-4 h-4 text-rose-400" />}
            {toast.type === 'info' && <AlertCircle className="w-4 h-4 text-blue-400" />}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        )}

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 glass-panel rounded-2xl border border-white/5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-600/20 rounded-xl border border-purple-500/30 text-purple-400">
              <Network className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-300 via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
                Full Stack Project
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">Graph Hierarchy Builder & Cycle Detector</p>
            </div>
          </div>
          
          {/* Student Info Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-xs font-mono border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
            <div className="bg-white/3 border border-white/5 rounded-lg px-3 py-1.5">
              <span className="text-purple-400">user_id:</span> <span className="text-slate-200 font-semibold">{result?.user_id || 'divyerana_22112004'}</span>
            </div>
            <div className="bg-white/3 border border-white/5 rounded-lg px-3 py-1.5">
              <span className="text-indigo-400">roll_no:</span> <span className="text-slate-200 font-semibold">{result?.college_roll_number || '2310990329'}</span>
            </div>
          </div>
        </header>

        {/* Dashboard Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Input & Control Form */}
          <section className="lg:col-span-5 flex flex-col gap-6">
            <div className="glass-panel rounded-2xl p-6 border border-white/5 shadow-2xl flex-1 flex flex-col">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-200">
                <GitFork className="w-4 h-4 text-purple-400" />
                Input Graph Edges
              </h2>

              <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4">
                <div className="relative flex-1 min-h-[300px] flex flex-col">
                  <textarea
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder="Enter edges, e.g.&#10;A->B&#10;A->C&#10;B->D&#10;&#10;Or comma separated: A->B, B->C"
                    className="w-full flex-1 p-4 rounded-xl font-mono text-sm glass-input focus:ring-2 resize-none"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={loadSampleData}
                    className="absolute bottom-3 right-3 text-xs bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 font-medium px-3 py-1.5 rounded-lg border border-purple-500/25 transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Load Preset
                  </button>
                </div>

                {/* Form Buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 py-3 px-4 rounded-xl font-semibold glass-button-secondary text-slate-300 flex items-center justify-center gap-2 text-sm"
                    disabled={loading}
                  >
                    <RotateCcw className="w-4 h-4" /> Reset
                  </button>
                  
                  <button
                    type="submit"
                    className="flex-[2] py-3 px-4 rounded-xl font-semibold glass-button text-white flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" /> Build Graph
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* Right Panel: Output & Visualization */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Loading / Empty / Error State */}
            {!result && !error && !loading && (
              <div className="glass-panel rounded-2xl p-12 border border-white/5 shadow-2xl flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center mb-4 text-slate-500">
                  <Network className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-slate-300">No Graph Rendered</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1">
                  Enter relationship links in the left panel and click "Build Graph" to construct the tree diagrams and run validation rules.
                </p>
                <button
                  onClick={loadSampleData}
                  className="mt-4 text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 px-4 py-2 rounded-xl border border-white/10 transition-all"
                >
                  Quick Start with Presets
                </button>
              </div>
            )}

            {loading && !result && (
              <div className="glass-panel rounded-2xl p-12 border border-white/5 shadow-2xl flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin mb-4" />
                <h3 className="text-lg font-semibold text-purple-300">Calculating Topologies</h3>
                <p className="text-sm text-slate-500 mt-1">Verifying cycles, structural parents, and computing depth...</p>
              </div>
            )}

            {error && (
              <div className="glass-panel rounded-2xl p-6 border border-rose-500/20 bg-rose-500/5 shadow-2xl flex items-start gap-4">
                <div className="p-3 bg-rose-500/20 rounded-xl text-rose-400 border border-rose-500/30">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-rose-300">Calculation Error</h3>
                  <p className="text-sm text-rose-400/80 mt-1 font-mono">{error}</p>
                </div>
              </div>
            )}

            {/* Success Result Panel */}
            {result && !loading && (
              <div className="flex-1 flex flex-col gap-6">
                
                {/* Summary Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-panel rounded-xl p-4 border border-white/5 shadow-md">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Trees</span>
                    <span className="text-2xl font-bold text-purple-400 mt-1 block">{result.summary.total_trees}</span>
                  </div>
                  <div className="glass-panel rounded-xl p-4 border border-white/5 shadow-md">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Cycles</span>
                    <span className="text-2xl font-bold text-amber-400 mt-1 block">{result.summary.total_cycles}</span>
                  </div>
                  <div className="glass-panel rounded-xl p-4 border border-white/5 shadow-md">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Duplicates</span>
                    <span className="text-2xl font-bold text-indigo-400 mt-1 block">{result.duplicate_edges.length}</span>
                  </div>
                  <div className="glass-panel rounded-xl p-4 border border-white/5 shadow-md">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Invalids</span>
                    <span className="text-2xl font-bold text-rose-400 mt-1 block">{result.invalid_entries.length}</span>
                  </div>
                </div>

                {/* Largest Tree Root Banner */}
                {result.summary.largest_tree_root && (
                  <div className="glass-panel rounded-xl px-4 py-3 border border-purple-500/20 bg-purple-500/5 shadow-md flex items-center justify-between text-sm">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      Largest Hierarchical Tree Root:
                    </span>
                    <span className="font-mono font-bold bg-purple-500/20 text-purple-300 px-3 py-1 rounded border border-purple-500/30">
                      {result.summary.largest_tree_root}
                    </span>
                  </div>
                )}

                {/* Main Tabbed Output View */}
                <div className="glass-panel rounded-2xl border border-white/5 shadow-2xl flex-1 flex flex-col overflow-hidden">
                  
                  {/* Tab Navigation */}
                  <div className="flex border-b border-white/5 bg-slate-900/50">
                    <button
                      onClick={() => setActiveTab('hierarchies')}
                      className={`flex-1 py-3 px-4 font-semibold text-sm border-b-2 transition-all flex items-center justify-center gap-2 ${
                        activeTab === 'hierarchies' 
                          ? 'border-purple-500 text-purple-300 bg-white/3' 
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Layers className="w-4 h-4" /> Topologies ({result.hierarchies.length})
                    </button>
                    <button
                      onClick={() => setActiveTab('details')}
                      className={`flex-1 py-3 px-4 font-semibold text-sm border-b-2 transition-all flex items-center justify-center gap-2 ${
                        activeTab === 'details' 
                          ? 'border-purple-500 text-purple-300 bg-white/3' 
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <ShieldAlert className="w-4 h-4" /> Edges Details
                    </button>
                    <button
                      onClick={() => setActiveTab('json')}
                      className={`flex-1 py-3 px-4 font-semibold text-sm border-b-2 transition-all flex items-center justify-center gap-2 ${
                        activeTab === 'json' 
                          ? 'border-purple-500 text-purple-300 bg-white/3' 
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <FileJson className="w-4 h-4" /> Response JSON
                    </button>
                  </div>

                  {/* Tab Contents */}
                  <div className="p-6 flex-1 overflow-y-auto max-h-[450px]">
                    
                    {/* 1. Hierarchies Tab */}
                    {activeTab === 'hierarchies' && (
                      <div className="space-y-6">
                        {result.hierarchies.length === 0 ? (
                          <div className="text-center text-slate-500 py-8">
                            No hierarchies were constructed. Enter valid edges first.
                          </div>
                        ) : (
                          result.hierarchies.map((hierarchy, idx) => {
                            if (hierarchy.has_cycle) {
                              return (
                                <div key={idx} className="p-4 bg-rose-500/5 border border-rose-500/25 rounded-xl flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
                                      <RotateCcw className="w-4 h-4 animate-spin" />
                                    </span>
                                    <div>
                                      <h4 className="font-semibold text-rose-300 text-sm">Cyclic Node Group</h4>
                                      <p className="text-xs text-rose-400/80">Lexicographically resolved root: Node {hierarchy.root}</p>
                                    </div>
                                  </div>
                                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                    CYCLE
                                  </span>
                                </div>
                              );
                            }

                            return (
                              <div key={idx} className="p-4 bg-white/3 border border-white/5 rounded-xl space-y-3">
                                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                                    <h4 className="font-semibold text-slate-200 text-sm">Tree Hierarchy</h4>
                                  </div>
                                  <span className="text-xs font-mono bg-white/5 text-slate-400 px-2 py-0.5 rounded border border-white/10">
                                    depth: {hierarchy.depth}
                                  </span>
                                </div>
                                <div className="font-mono pt-1">
                                  <TreeView 
                                    nodeName={hierarchy.root} 
                                    childrenObj={hierarchy.tree[hierarchy.root]} 
                                    depth={0} 
                                  />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {/* 2. Edges Details Tab */}
                    {activeTab === 'details' && (
                      <div className="space-y-6">
                        
                        {/* Duplicate Edges */}
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500" />
                            Duplicate Edges ({result.duplicate_edges.length})
                          </h4>
                          {result.duplicate_edges.length === 0 ? (
                            <p className="text-xs text-slate-500 italic pl-4">No duplicate edges found.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2 pl-4">
                              {result.duplicate_edges.map((edge, i) => (
                                <span key={i} className="text-xs font-mono bg-indigo-500/10 text-indigo-300 px-2.5 py-1 rounded border border-indigo-500/20">
                                  {edge}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <hr className="border-white/5" />

                        {/* Invalid Entries */}
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            Invalid Entries ({result.invalid_entries.length})
                          </h4>
                          {result.invalid_entries.length === 0 ? (
                            <p className="text-xs text-slate-500 italic pl-4">No invalid entries found.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2 pl-4">
                              {result.invalid_entries.map((entry, i) => (
                                <span key={i} className="text-xs font-mono bg-rose-500/10 text-rose-300 px-2.5 py-1 rounded border border-rose-500/20">
                                  {entry || 'empty string'}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>
                    )}

                    {/* 3. Raw Response JSON Tab */}
                    {activeTab === 'json' && (
                      <div className="relative">
                        <button
                          onClick={handleCopyJson}
                          className="absolute top-2 right-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all border border-white/5"
                          title="Copy JSON to clipboard"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <pre className="p-4 rounded-xl bg-slate-950 border border-white/5 font-mono text-xs text-purple-300 overflow-x-auto">
                          {JSON.stringify(result, null, 2)}
                        </pre>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

          </section>

        </main>

        {/* Footer */}
        <footer className="text-center py-6 text-xs text-slate-600 border-t border-white/5">
          <p>© {new Date().getFullYear()} Chitkara University Full Stack Engineering Challenge. Designed with premium glassmorphism.</p>
        </footer>

      </div>
    </div>
  );
}
