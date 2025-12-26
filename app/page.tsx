"use client";
import { useState, useRef, useEffect } from "react";

interface DFDResult {
  success: boolean;
  system: string;
  tables: any[];
  mermaid: { level0: string; level1: string; level2?: string };
  vbs: { level0: string; level1: string; level2?: string };
}

export default function Home() {
  const [result, setResult] = useState<DFDResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"level0" | "level1" | "level2">("level0");
  const [activeView, setActiveView] = useState<"diagram" | "code">("diagram");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const form = new FormData();
      form.append("sql", file);
      const res = await fetch("/api/parse-sql", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to process file");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  const currentMermaid = activeTab === "level0" ? result?.mermaid.level0 : activeTab === "level1" ? result?.mermaid.level1 : result?.mermaid.level2;
  const currentVbs = activeTab === "level0" ? result?.vbs.level0 : activeTab === "level1" ? result?.vbs.level1 : result?.vbs.level2;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block mb-4 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg">
            <span className="text-blue-300 text-sm font-semibold">SQL To DFD Converter BY KYMZ</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Database Schema to DFD
          </h1>
          <p className="text-slate-400 text-lg">
            Convert your SQL database schema into accurate Data Flow Diagrams with academic notation
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4 text-white">Upload SQL File</h2>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-500/50 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400/80 hover:bg-blue-500/10 transition-all"
              >
                <svg className="w-12 h-12 mx-auto mb-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
                <p className="text-slate-300 font-medium mb-1">Click to upload</p>
                <p className="text-slate-500 text-sm">or drag and drop</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".sql"
                  onChange={handleUpload}
                  className="hidden"
                />
              </div>

              {loading && (
                <div className="mt-4 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border border-blue-500/30 border-t-blue-400"></div>
                  <span className="ml-3 text-slate-400">Processing...</span>
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {result && (
                <div className="mt-6 space-y-3">
                  <div className="p-3 bg-green-500/10 border border-green-500/50 rounded-lg">
                    <p className="text-green-400 text-sm font-medium">✓ Successfully processed</p>
                    <p className="text-green-300/80 text-xs mt-1">{result.tables.length} table(s) found</p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-300">Tables:</h3>
                    <div className="space-y-1">
                      {result.tables.map((table, i) => (
                        <div key={i} className="flex items-start text-xs text-slate-400 bg-slate-900/50 p-2 rounded">
                          <span className="text-blue-400 mr-2">•</span>
                          <div>
                            <p className="font-medium text-slate-200">{table.name}</p>
                            <p className="text-slate-500">{table.columns?.length || 0} columns</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Diagram & Code Section */}
          <div className="lg:col-span-2">
            {result ? (
              <div className="space-y-4">
                {/* Tabs */}
                <div className="flex gap-2 bg-slate-800/50 border border-slate-700/50 rounded-lg p-2">
                  {[
                    { id: "level0", label: "Level 0 - Context Diagram", desc: "System Overview" },
                    { id: "level1", label: "Level 1 - Detailed Diagram", desc: "Detailed View" },
                    { id: "level2", label: "Level 2 - Fields Diagram", desc: "Field Level" }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as "level0" | "level1" | "level2")}
                      className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                        activeTab === tab.id
                          ? "bg-blue-600/80 text-white shadow-lg shadow-blue-500/30"
                          : "bg-slate-700/30 text-slate-400 hover:bg-slate-700/50"
                      }`}
                    >
                      <div className="font-semibold">{tab.label}</div>
                      <div className="text-xs opacity-75">{tab.desc}</div>
                    </button>
                  ))}
                </div>

                {/* View Tabs */}
                <div className="flex gap-2 bg-slate-800/50 border border-slate-700/50 rounded-lg p-2">
                  {[
                    { id: "diagram", label: "📊 Mermaid Diagram", icon: "📊" },
                    { id: "code", label: "💻 VBScript Code", icon: "💻" }
                  ].map(view => (
                    <button
                      key={view.id}
                      onClick={() => setActiveView(view.id as "diagram" | "code")}
                      className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                        activeView === view.id
                          ? "bg-cyan-600/80 text-white shadow-lg shadow-cyan-500/30"
                          : "bg-slate-700/30 text-slate-400 hover:bg-slate-700/50"
                      }`}
                    >
                      {view.label}
                    </button>
                  ))}
                </div>

                {/* Content */}
                <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
                  {activeView === "diagram" ? (
                    <div className="p-6">
                      <div className="bg-white/5 rounded-lg p-4 overflow-auto max-h-[600px]">
                        <MermaidDiagram code={currentMermaid || ""} />
                      </div>
                      <button
                        onClick={() => downloadFile(currentMermaid || "", `dfd-level-${activeTab}.mmd`)}
                        className="mt-4 w-full px-4 py-2 bg-blue-600/80 hover:bg-blue-600 text-white rounded-lg font-medium transition-all"
                      >
                        Download Mermaid File
                      </button>
                    </div>
                  ) : (
                    <div className="p-6">
                      <div className="bg-slate-900/50 rounded-lg p-4 overflow-auto max-h-[600px] font-mono text-sm text-slate-300">
                        <pre>{currentVbs}</pre>
                      </div>
                      <button
                        onClick={() => downloadFile(currentVbs || "", `dfd-level-${activeTab}.vbs`)}
                        className="mt-4 w-full px-4 py-2 bg-cyan-600/80 hover:bg-cyan-600 text-white rounded-lg font-medium transition-all"
                      >
                        Download VBScript File
                      </button>
                    </div>
                  )}
                </div>

                {/* Legend */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded bg-blue-500"></div>
                      <span className="text-sm font-medium text-slate-300">Process</span>
                    </div>
                    <p className="text-xs text-slate-500">Data manipulation activity</p>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-amber-500"></div>
                      <span className="text-sm font-medium text-slate-300">Data Store</span>
                    </div>
                    <p className="text-xs text-slate-500">Database or file storage</p>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="text-sm font-medium text-slate-300">External Entity</span>
                    </div>
                    <p className="text-xs text-slate-500">Outside actor or system</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-12 text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-slate-400 text-lg">Upload a SQL file to generate DFD diagrams</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MermaidDiagram({ code }: { code: string }) {
  const [svg, setSvg] = useState<string>("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const renderDiagram = async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "loose" });
        const { svg: rendered } = await mermaid.render("diagram", code);
        setSvg(rendered);
      } catch (error) {
        console.error("Mermaid error:", error);
        setSvg(`<pre style="color: #ef5350; white-space: pre-wrap; font-size: 12px;">${code}</pre>`);
      }
    };

    if (code) {
      renderDiagram();
    }
  }, [code, mounted]);

  return (
    <div dangerouslySetInnerHTML={{ __html: svg || code }} className="w-full overflow-auto" />
  );
}