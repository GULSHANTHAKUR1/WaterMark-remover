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
  RotateCw,
  MoreVertical,
  History,
  LogOut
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="h-14 sm:h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-40 px-2.5 sm:px-4 lg:px-6 flex items-center justify-between shadow-xs">
      {/* Brand & Logo */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div 
          className="flex items-center gap-2 cursor-pointer flex-shrink-0" 
          onClick={() => window.location.reload()}
          title="AuraMark Watermark Remover"
        >
          <div className="w-8 h-8 sm:w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-amber-400 p-[1.5px] shadow-sm flex-shrink-0">
            <div className="w-full h-full bg-white rounded-[9.5px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-slate-900">
                Aura<span className="text-emerald-600">Mark</span>
              </span>
              <span className="hidden xs:inline-block text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Free
              </span>
            </div>
            <p className="text-[10px] text-slate-500 hidden md:block">Seamless Watermark Remover</p>
          </div>
        </div>

        {/* Active Document Badge (Tablet & Desktop) */}
        {docName && (
          <div className="hidden md:flex items-center gap-2 ml-2 pl-2 lg:ml-3 lg:pl-3 border-l border-slate-200">
            <div className="flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700 font-medium">
              {docType === 'pdf' ? (
                <FileText className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              ) : (
                <ImageIcon className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              )}
              <span className="truncate max-w-[120px] lg:max-w-[180px]">{docName}</span>
              {docType === 'pdf' && (
                <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono">
                  {pages.length}p
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Center View Switcher & Action (when document is loaded) */}
      {pages.length > 0 && (
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* View Mode Switcher */}
          <div className="flex items-center p-0.5 sm:p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setViewMode('editor')}
              title="Draw or Paint Mask Selection"
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                viewMode === 'editor'
                  ? 'bg-white text-emerald-800 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Brush className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Select</span>
            </button>

            <button
              onClick={() => setViewMode('split')}
              title="Compare Clean Result with Original"
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                viewMode === 'split'
                  ? 'bg-white text-emerald-800 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">Compare</span>
            </button>
          </div>

          {/* Primary Action Button: Remove Watermark */}
          <button
            onClick={() => processWatermarkRemoval(false)}
            disabled={isProcessing}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 border border-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex-shrink-0"
          >
            {isProcessing ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span className="hidden xs:inline">Removing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-200 flex-shrink-0" />
                <span className="hidden xs:inline">Remove Watermark</span>
                <span className="xs:hidden">Remove</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Right Controls & Profile / Mobile Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {pages.length > 0 && (
          <>
            {/* Upload New Document (Tablet & Desktop) */}
            <button
              onClick={onOpenNewFile}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload New</span>
            </button>

            {/* Export Clean File */}
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-all shadow-xs"
              title="Download Clean Watermark-Free Document"
            >
              <Download className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
              <span className="hidden sm:inline">Download Clean</span>
              <span className="sm:hidden">Export</span>
            </button>
          </>
        )}

        {/* Free Account Profile / User Menu */}
        {user && user.isRegistered ? (
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-1 sm:gap-2 p-1 sm:pl-2 sm:pr-2.5 sm:py-1 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
              title="Account & History"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {user.name ? user.name[0] : 'U'}
              </div>
              <span className="text-xs font-semibold text-slate-700 hidden lg:inline">{user.name}</span>
              <ChevronDown className="w-3 h-3 text-slate-500 hidden sm:inline" />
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
                  <History className="w-3.5 h-3.5 text-slate-500" />
                  <span>Project History</span>
                </button>

                {pages.length > 0 && (
                  <button
                    onClick={() => {
                      if (onOpenNewFile) onOpenNewFile();
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors text-left"
                  >
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>Upload New File</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    logout();
                    if (onOpenNewFile) onOpenNewFile();
                    setIsProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left mt-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Free Sign In</span>
              <span className="sm:hidden">Sign In</span>
            </button>

            {/* Mobile Dropdown Menu for Quick Actions */}
            {pages.length > 0 && (
              <div className="relative lg:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {isMobileMenuOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-48 light-dropdown rounded-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onMouseLeave={() => setIsMobileMenuOpen(false)}
                  >
                    <button
                      onClick={() => {
                        if (onOpenNewFile) onOpenNewFile();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors text-left"
                    >
                      <Upload className="w-3.5 h-3.5 text-slate-500" />
                      <span>Upload New File</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsExportModalOpen(true);
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition-colors text-left"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Download Clean File</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
