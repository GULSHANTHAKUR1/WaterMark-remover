import React from 'react';
import { useEditor } from '../context/EditorContext';
import { Layers, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PageFilmstrip() {
  const { 
    pages, 
    currentPageIndex, 
    setCurrentPageIndex 
  } = useEditor();

  if (pages.length <= 1) return null;

  return (
    <div className="h-12 sm:h-14 lg:h-16 border-t border-slate-200 bg-white/95 backdrop-blur-md px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 z-20 shadow-xs">
      <div className="flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-slate-700 flex-shrink-0">
        <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
        <span className="hidden sm:inline">Pages ({pages.length}):</span>
        <span className="sm:hidden text-[11px]">P.{currentPageIndex + 1}/{pages.length}</span>
      </div>

      {/* Thumbnails Row */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 px-1 max-w-xl scrollbar-none overscroll-contain">
        {pages.map((p, idx) => {
          const isCurrent = currentPageIndex === idx;
          return (
            <button
              key={idx}
              onClick={() => setCurrentPageIndex(idx)}
              className={`group relative flex-shrink-0 w-14 h-8 sm:w-18 sm:h-10 lg:w-20 lg:h-11 rounded-lg overflow-hidden border transition-all text-left ${
                isCurrent
                  ? 'border-emerald-600 ring-2 ring-emerald-500/40 shadow-sm scale-[1.02]'
                  : 'border-slate-300 hover:border-slate-400 opacity-80 hover:opacity-100 bg-slate-100'
              }`}
            >
              <img
                src={p.currentDataUrl}
                alt={`Page ${idx + 1}`}
                className="w-full h-full object-cover object-top"
              />

              <div className="absolute top-0.5 left-0.5 bg-slate-900/80 text-white px-1 py-0.2 rounded text-[7px] sm:text-[8px] font-bold">
                {idx + 1}
              </div>

              {p.hasWatermarkRemoved && (
                <div className="absolute bottom-0.5 right-0.5 bg-emerald-600 text-white rounded-full p-0.5">
                  <CheckCircle2 className="w-2 sm:w-2.5 h-2 sm:h-2.5" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Navigation Arrows */}
      <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
        <button
          onClick={() => setCurrentPageIndex((i) => Math.max(0, i - 1))}
          disabled={currentPageIndex === 0}
          className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 transition-colors"
          title="Previous Page"
        >
          <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <span className="hidden sm:inline text-xs font-mono font-bold text-slate-700 px-1">
          {currentPageIndex + 1} / {pages.length}
        </span>

        <button
          onClick={() => setCurrentPageIndex((i) => Math.min(pages.length - 1, i + 1))}
          disabled={currentPageIndex === pages.length - 1}
          className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 transition-colors"
          title="Next Page"
        >
          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>
    </div>
  );
}
