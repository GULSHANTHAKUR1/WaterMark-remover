import React, { useEffect } from 'react';
import { 
  Brush, 
  Square, 
  Lasso,
  Eraser, 
  Trash2, 
  Undo2, 
  Redo2,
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

  const tools = [
    { id: 'draw', label: 'Draw Area', key: 'D', icon: Lasso, desc: 'Draw freeform shape around watermark to fill' },
    { id: 'rect', label: 'Box Tool', key: 'R', icon: Square, desc: 'Drag rectangle box over watermark' },
    { id: 'brush', label: 'Brush', key: 'B', icon: Brush, desc: 'Paint directly over watermark' },
    { id: 'eraser', label: 'Eraser', key: 'E', icon: Eraser, desc: 'Erase mask selection' },
  ];

  // Keyboard shortcuts (D = Draw Lasso, R = Box, B = Brush, E = Eraser, Ctrl+Z = Undo)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'd' || e.key === 'D') setActiveTool('draw');
      if (e.key === 'r' || e.key === 'R') setActiveTool('rect');
      if (e.key === 'b' || e.key === 'B') setActiveTool('brush');
      if (e.key === 'e' || e.key === 'E') setActiveTool('eraser');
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

  return (
    <div className="flex flex-col gap-2.5 p-2 rounded-2xl bg-white border border-slate-200 shadow-xl select-none">
      {/* Tool Buttons with Clear Text & Shortcuts */}
      <div className="flex flex-col gap-1.5">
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
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/50'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline">{tool.label}</span>
              <span className={`text-[9px] px-1 py-0.2 rounded font-mono ml-auto ${
                isActive ? 'bg-emerald-700/60 text-emerald-100' : 'bg-slate-100 text-slate-500'
              }`}>
                {tool.key}
              </span>
            </button>
          );
        })}
      </div>

      <div className="w-full h-px bg-slate-200 my-0.5" />

      {/* Brush Size Adjustment */}
      {(activeTool === 'brush' || activeTool === 'eraser' || activeTool === 'draw') && (
        <div className="flex flex-col gap-1 px-1 py-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
            <span>Size:</span>
            <span className="font-mono text-emerald-700">{brushSize}px</span>
          </div>
          <input
            type="range"
            min="6"
            max="120"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-full h-1.5 accent-emerald-600 cursor-pointer"
            title="Brush thickness"
          />
        </div>
      )}

      <div className="w-full h-px bg-slate-200 my-0.5" />

      {/* Actions: Clear Mask & Undo/Redo */}
      <div className="flex items-center justify-between gap-1">
        <button
          onClick={clearCurrentMask}
          disabled={isProcessing}
          className="flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1 text-[11px] font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          title="Clear all selections"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Clear</span>
        </button>

        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0 || isProcessing}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-30"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleRedo}
          disabled={redoStack.length === 0 || isProcessing}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-30"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
