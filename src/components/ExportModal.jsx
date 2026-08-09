import React, { useState } from 'react';
import { useEditor } from '../context/EditorContext';
import { useAuth } from '../context/AuthContext';
import { 
  X, 
  Download, 
  FileText, 
  Image as ImageIcon, 
  Sparkles, 
  ShieldCheck 
} from 'lucide-react';

export default function ExportModal() {
  const { 
    isExportModalOpen, 
    setIsExportModalOpen, 
    triggerExport, 
    docType, 
    pages 
  } = useEditor();

  const { user, setIsAuthModalOpen } = useAuth();

  const [selectedFormat, setSelectedFormat] = useState(docType === 'pdf' ? 'pdf' : 'jpg');

  if (!isExportModalOpen) return null;

  const handleDownload = () => {
    if (!user || !user.isRegistered) {
      setIsExportModalOpen(false);
      setIsAuthModalOpen(true);
      return;
    }
    triggerExport(selectedFormat, 'original');
    setIsExportModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-7 border border-slate-200 shadow-2xl animate-in zoom-in-95 duration-150 scrollbar-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setIsExportModalOpen(false)}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center mx-auto mb-3 shadow-sm">
            <Download className="w-6 h-6 text-emerald-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 font-display">Download Clean Document</h3>
          <p className="text-xs text-slate-500 mt-1">
            Choose your format to download the watermark-free file.
          </p>
        </div>

        {/* Format Selector */}
        <div className="flex flex-col gap-2 mb-5">
          <label className="text-xs font-bold text-slate-700">Choose Format</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedFormat('pdf')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                selectedFormat === 'pdf'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-5 h-5 text-emerald-600" />
              <span className="text-xs">Clean PDF</span>
              <span className="text-[10px] text-slate-500">{pages.length} Pages</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFormat('jpg')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                selectedFormat === 'jpg'
                  ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-sm font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ImageIcon className="w-5 h-5 text-amber-600" />
              <span className="text-xs">Clean JPG</span>
              <span className="text-[10px] text-slate-500">Original Resolution</span>
            </button>
          </div>
        </div>

        {/* Free Badge */}
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-emerald-800">Free Registered User</span>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
            Free Download
          </span>
        </div>

        {/* Download Action */}
        <button
          onClick={handleDownload}
          className="w-full py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Download Clean {selectedFormat.toUpperCase()}</span>
        </button>
      </div>
    </div>
  );
}
