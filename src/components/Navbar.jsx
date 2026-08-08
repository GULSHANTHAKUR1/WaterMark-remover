import React, { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  Upload, 
  User, 
  CheckCircle2, 
  ChevronDown,
  Columns2,
  Brush,
  FileText,
  Image as ImageIcon,
  RotateCw
} from 'lucide-react';
import { useEditor } from '../context/EditorContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenNewFile }) {
  const { 
    docName, 
    docType, 
    pages, 
    viewMode, 
    setViewMode, 
    isProcessing,
    processWatermarkRemoval,
    setIsExportModalOpen 
  } = useEditor();

  const { 
    user, 
    setIsAuthModalOpen, 
    setIsDashboardOpen, 
    logout 
  } = useAuth();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return (
    <header className="h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-6 flex items-center justify-between shadow-sm">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.location.reload()}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-amber-400 p-[1.5px] shadow-sm">
            <div className="w-full h-full bg-white rounded-[9.5px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-base tracking-tight text-slate-900">
                Aura<span className="text-emerald-600">Mark</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Free
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">Seamless Watermark Remover</p>
          </div>
        </div>

        {/* Active Document Badge */}
        {docName && (
          <div className="hidden md:flex items-center gap-2 ml-3 pl-3 border-l border-slate-200">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700 font-medium">
              {docType === 'pdf' ? (
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span className="truncate max-w-[180px]">{docName}</span>
              {docType === 'pdf' && (
                <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono">
                  {pages.length} {pages.length === 1 ? 'page' : 'pages'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Center View Controls (when document is active) */}
      {pages.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setViewMode('editor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'editor'
                  ? 'bg-white text-emerald-800 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Brush className="w-3.5 h-3.5 text-emerald-600" />
              <span>Select Watermark</span>
            </button>

            <button
              onClick={() => setViewMode('split')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'split'
                  ? 'bg-white text-emerald-800 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5 text-amber-600" />
              <span>Compare Result</span>
            </button>
          </div>

          {/* Direct "Remove Watermark" Action Button right in Navbar */}
          <button
            onClick={() => processWatermarkRemoval(false)}
            disabled={isProcessing}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 border border-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Removing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>Remove Watermark</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {pages.length > 0 && (
          <button
            onClick={onOpenNewFile}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload New</span>
          </button>
        )}

        {/* Export Clean File */}
        {pages.length > 0 && (
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-amber-700" />
            <span>Download Clean File</span>
          </button>
        )}

        {/* Free Account Profile */}
        {user && user.isRegistered ? (
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {user.name ? user.name[0] : 'U'}
              </div>
              <span className="text-xs font-semibold text-slate-700 hidden lg:inline">{user.name}</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>

            {isProfileMenuOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 light-dropdown rounded-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                onMouseLeave={() => setIsProfileMenuOpen(false)}
              >
                <div className="p-2.5 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-800">{user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Free Account Active
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsDashboardOpen(true);
                    setIsProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors text-left"
                >
                  <span>Project History</span>
                </button>

                <button
                  onClick={() => {
                    logout();
                    if (onOpenNewFile) onOpenNewFile();
                    setIsProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left mt-1"
                >
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 transition-all"
          >
            <User className="w-3.5 h-3.5" />
            <span>Free Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
