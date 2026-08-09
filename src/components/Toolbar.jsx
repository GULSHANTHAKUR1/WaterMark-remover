import React, { useEffect, useState } from 'react';
import { 
  Brush, 
  Square, 
  Lasso, 
  Eraser, 
  Trash2, 
  Undo2, 
  Redo2, 
  Sliders,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles
} from 'lucide-react';
import { useEditor } from '../context/EditorContext';

export default function Toolbar() {
  const {
    activeTool,
    setActiveTool,
    brushSize,
    setBrushSize,
    clearCurrentMask,
    handleUndo,
    handleRedo,
    undoStack,
    redoStack,
    isProcessing,
  } = useEditor();

  // Minimizable state: user can collapse or open anytime
  const [isMinimized, setIsMinimized] = useState(false);

  const tools = [
    { id: 'draw', label: 'Draw Lasso', shortLabel: 'Lasso', key: 'D', icon: Lasso, desc: 'Freehand outline around watermark' },
    { id: 'rect', label: 'Box Tool', shortLabel: 'Box', key: 'R', icon: Square, desc: 'Drag rectangle box over watermark' },
    { id: 'brush', label: 'Brush Tool', shortLabel: 'Brush', key: 'B', icon: Brush, desc: 'Paint directly over watermark' },
    { id: 'eraser', label: 'Eraser', shortLabel: 'Eraser', key: 'E', icon: Eraser, desc: 'Erase mask selection' },
  ];

  const currentToolObj = tools.find((t) => t.id === activeTool) || tools[2];
  const CurrentIcon = currentToolObj.icon;

  // Keyboard shortcuts (D = Draw Lasso, R = Box, B = Brush, E = Eraser, Ctrl+Z = Undo, M = Minimize)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'd' || e.key === 'D') setActiveTool('draw');
      if (e.key === 'r' || e.key === 'R') setActiveTool('rect');
      if (e.key === 'b' || e.key === 'B') setActiveTool('brush');
      if (e.key === 'e' || e.key === 'E') setActiveTool('eraser');
      if (e.key === 'm' || e.key === 'M') setIsMinimized((prev) => !prev);
      if (e.key === '[' ) setBrushSize((s) => Math.max(6, s - 6));
      if (e.key === ']' ) setBrushSize((s) => Math.min(120, s + 6));
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTool, setBrushSize, handleUndo, handleRedo]);

  // MINIMIZED STATE: Small compact floating pill on the side
  if (isMinimized) {
    return (
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl floating-glass-dock shadow-xl select-none animate-in fade-in zoom-in-95 duration-150 border border-slate-200">
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          title="Click to Open Tools Menu (M)"
        >
          <CurrentIcon className="w-4 h-4" />
          <span className="font-semibold">{currentToolObj.shortLabel}</span>
          <span className="font-mono text-[11px] bg-emerald-700/80 px-1.5 py-0.5 rounded text-emerald-100">
            {brushSize}px
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-emerald-200 ml-0.5" />
        </button>

        {/* Quick Undo / Redo when minimized */}
        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0 || isProcessing}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-30"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleRedo}
          disabled={redoStack.length === 0 || isProcessing}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-30"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  // OPEN / EXPANDED STATE: Full Left-docked floating panel with minimize toggle & scroll
  return (
    <div className="flex flex-col gap-2 p-2.5 rounded-2xl floating-glass-dock shadow-2xl border border-slate-200 select-none max-w-[240px] sm:max-w-[260px] max-h-[calc(100vh-140px)] overflow-y-auto scrollbar-none animate-in fade-in zoom-in-95 duration-150">
      {/* Header with Minimize Button */}
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/80 px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-emerald-600" />
          Tools
        </span>
        <button
          onClick={() => setIsMinimized(true)}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex items-center gap-1 text-[10px] font-medium"
          title="Minimize Tools Panel to save workspace (M)"
        >
          <span>Minimize</span>
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tool Buttons List */}
      <div className="flex flex-col gap-1">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              disabled={isProcessing}
              title={`${tool.label} (${tool.key}) - ${tool.desc}`}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/40'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{tool.label}</span>
              <span className={`text-[9px] px-1 py-0.2 rounded font-mono ml-auto ${
                isActive ? 'bg-emerald-700/60 text-emerald-100' : 'bg-slate-100 text-slate-500'
              }`}>
                {tool.key}
              </span>
            </button>
          );
        })}
      </div>

      <div className="w-full h-px bg-slate-200/80 my-0.5" />

      {/* Brush Size Adjustment Slider */}
      <div className="flex flex-col gap-1.5 px-1 py-1">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span>Brush Size:</span>
          <span className="font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded text-[11px]">
            {brushSize}px
          </span>
        </div>
        <input
          type="range"
          min="6"
          max="120"
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-full h-1.5 accent-emerald-600 cursor-pointer"
          title="Brush thickness ([ or ] to adjust)"
        />
        <div className="flex justify-between text-[9px] text-slate-400 font-mono">
          <span>6px</span>
          <span>60px</span>
          <span>120px</span>
        </div>
      </div>

      <div className="w-full h-px bg-slate-200/80 my-0.5" />

      {/* Actions: Clear Mask & Undo/Redo */}
      <div className="flex items-center justify-between gap-1 pt-0.5">
        <button
          onClick={clearCurrentMask}
          disabled={isProcessing}
          className="flex-1 py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 text-[11px] font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-200"
          title="Clear all drawn mask selections"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
          <span>Clear</span>
        </button>

        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0 || isProcessing}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-30"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          onClick={handleRedo}
          disabled={redoStack.length === 0 || isProcessing}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-30"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
