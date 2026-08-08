import React from 'react';
import { 
  Sparkles, 
  Wand2, 
  Layers, 
  Sliders, 
  Check, 
  RefreshCw, 
  Download, 
  HelpCircle,
  FileCheck2,
  Cpu
} from 'lucide-react';
import { useEditor } from '../context/EditorContext';
import { useAuth } from '../context/AuthContext';

export default function Inspector() {
  const {
    docType,
    pages,
    currentPageIndex,
    inpaintMode,
    setInpaintMode,
    featherRadius,
    setFeatherRadius,
    textureStrength,
    setTextureStrength,
    isProcessing,
    processProgress,
    statusMessage,
    processWatermarkRemoval,
    applyMaskToAllPages,
    setIsExportModalOpen,
  } = useEditor();

  const { user } = useAuth();
  const currentPage = pages[currentPageIndex];

  const modes = [
    {
      id: 'seamless',
      title: 'Seamless Poisson Gradient',
      subtitle: 'Telea + Gradient Domain',
      desc: 'Blends boundary color normals inward with zero seam line. Ideal for general photos & clean text documents.',
      badge: 'Recommended',
    },
    {
      id: 'texture',
      title: 'Exemplar Texture Synthesis',
      subtitle: 'PatchMatch Texture Match',
      desc: 'Samples surrounding texture & paper grain to reconstruct complex background patterns and grids.',
      badge: 'Texture / Grain',
    },
    {
      id: 'subtraction',
      title: 'Translucent Stamp Subtraction',
      subtitle: 'Alpha Inversion Decoupling',
      desc: 'Calculates watermark tint and subtracts diagonal stamps without erasing text underneath.',
      badge: 'Stamps & Text',
    },
  ];

  return (
    <div className="w-80 border-l border-white/[0.08] bg-[#0b0f19]/80 backdrop-blur-xl flex flex-col h-full overflow-y-auto p-4 gap-5">
      {/* Engine Header */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Inpainting Engine
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            Free Active
          </span>
        </div>
        <p className="text-[11px] text-slate-400 mt-1">
          Intelligent background blending without harsh patches or blurry smudges.
        </p>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-300">
          Blending Algorithm Mode
        </label>

        <div className="flex flex-col gap-2">
          {modes.map((m) => {
            const isSelected = inpaintMode === m.id;
            return (
              <div
                key={m.id}
                onClick={() => setInpaintMode(m.id)}
                className={`p-3 rounded-xl cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-600/15'
                    : 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.15] hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                    {m.title}
                  </span>
                  <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/[0.04] text-slate-400'
                  }`}>
                    {m.badge}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fine-Tuning Sliders */}
      <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-300">Boundary Feathering</span>
          <span className="text-xs font-mono text-indigo-400">{featherRadius}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="12"
          value={featherRadius}
          onChange={(e) => setFeatherRadius(Number(e.target.value))}
          className="w-full h-1 accent-indigo-500 cursor-pointer"
        />

        <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
          <span className="text-xs font-medium text-slate-300">Texture Grain Variance</span>
          <span className="text-xs font-mono text-cyan-400">{Math.round(textureStrength * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.2"
          max="1.0"
          step="0.05"
          value={textureStrength}
          onChange={(e) => setTextureStrength(Number(e.target.value))}
          className="w-full h-1 accent-cyan-400 cursor-pointer"
        />
      </div>

      {/* PDF Batch Multi-Page Helper */}
      {docType === 'pdf' && pages.length > 1 && (
        <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/15">
          <div className="flex items-center gap-2 mb-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-200">
              Multi-Page PDF Batch Tool
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            If the watermark appears in the same position on every page, copy this mask across all {pages.length} pages.
          </p>
          <button
            onClick={applyMaskToAllPages}
            className="w-full py-1.5 rounded-lg text-xs font-medium text-indigo-300 hover:text-white bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 transition-all flex items-center justify-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Apply Mask to All {pages.length} Pages</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-auto flex flex-col gap-2 pt-4 border-t border-white/[0.08]">
        {/* Progress & Status Message */}
        {isProcessing && (
          <div className="p-3 rounded-xl bg-indigo-950/60 border border-indigo-500/40 animate-pulse">
            <div className="flex items-center justify-between text-xs font-medium text-indigo-300 mb-1.5">
              <span>{statusMessage || 'Inpainting in progress...'}</span>
              <span>{processProgress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${processProgress}%` }}
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
              />
            </div>
          </div>
        )}

        {/* Primary Inpaint Trigger Button */}
        <button
          onClick={() => processWatermarkRemoval(false)}
          disabled={isProcessing}
          className="w-full py-3 rounded-xl font-semibold text-xs tracking-wide text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 shadow-xl shadow-indigo-600/25 border border-indigo-400/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-white" />
          <span>{isProcessing ? 'Removing Watermark...' : 'Remove Watermark (Free)'}</span>
        </button>

        {/* If multi-page PDF, batch button */}
        {docType === 'pdf' && pages.length > 1 && (
          <button
            onClick={() => processWatermarkRemoval(true)}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl font-medium text-xs text-indigo-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all flex items-center justify-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Process All {pages.length} Pages</span>
          </button>
        )}

        {/* Export Trigger */}
        <button
          onClick={() => setIsExportModalOpen(true)}
          className="w-full py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.03] transition-colors flex items-center justify-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Options</span>
        </button>
      </div>
    </div>
  );
}
