import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  Check, 
  Zap
} from 'lucide-react';
import { loadPdfPages } from '../engine/pdfProcessor';
import { createSampleWatermarkedPdf, createSampleWatermarkedJpg } from '../utils/sampleData';
import { useEditor } from '../context/EditorContext';

export default function Dropzone() {
  const { loadImageDocument, loadPdfDocument } = useEditor();
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      try {
        const result = await loadPdfPages(file, 2.0);
        loadPdfDocument(result.pages, file.name);
      } catch (err) {
        console.error('Failed to load PDF:', err);
        alert('Could not render this PDF. Please make sure it is a valid document.');
      }
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        loadImageDocument(e.target.result, file.name);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload a valid PDF document or JPG/PNG image.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleLoadSamplePdf = async () => {
    setIsLoadingSample(true);
    try {
      const pdfBytes = await createSampleWatermarkedPdf();
      const result = await loadPdfPages(pdfBytes.buffer, 2.0);
      loadPdfDocument(result.pages, 'Nexus_Contract_Sample.pdf');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleLoadSampleJpg = () => {
    setIsLoadingSample(true);
    try {
      const dataUrl = createSampleWatermarkedJpg();
      loadImageDocument(dataUrl, 'Landscape_Photo_Sample.jpg');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingSample(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-4 py-6 sm:py-10 lg:py-14">
      {/* Clean Subtle Header */}
      <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-[11px] sm:text-xs font-semibold text-emerald-800 mb-3 sm:mb-4">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
          <span>100% Free & Seamless Background Blending</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 font-display mb-2.5 sm:mb-3 leading-tight">
          Remove Watermarks from <br className="hidden xs:inline" />
          <span className="text-emerald-600">PDFs & JPGs</span> Easily
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
          Upload your file, brush or box the watermark, and remove it seamlessly without leaving a blurry patch. Works on mobile, tablet, and laptop.
        </p>
      </div>

      {/* Main Upload Dropzone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative rounded-3xl p-6 sm:p-10 lg:p-12 text-center transition-all duration-200 cursor-pointer ${
          isDragging
            ? 'bg-emerald-50 border-2 border-dashed border-emerald-500 scale-[1.01] shadow-lg'
            : 'bg-white border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/30 shadow-xs'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,image/png,image/jpeg,image/webp,image/jpg"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFile(e.target.files[0]);
            }
          }}
        />

        <div className="flex flex-col items-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center mb-3.5 sm:mb-4 shadow-xs">
            <Upload className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-700" />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1 font-display">
            Click to upload PDF or JPG
          </h3>
          <p className="text-xs text-slate-500 mb-4 sm:mb-5 max-w-sm">
            Or drag and drop your document here. Supports multi-page PDFs, JPGs, and PNGs.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-slate-100 border border-slate-200">
              <FileText className="w-3.5 h-3.5 text-emerald-600" /> Multi-Page PDF
            </span>
            <span className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-slate-100 border border-slate-200">
              <ImageIcon className="w-3.5 h-3.5 text-amber-600" /> JPG / PNG
            </span>
            <span className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 100% Free
            </span>
          </div>
        </div>
      </div>

      {/* 1-Click Samples */}
      <div className="mt-6 sm:mt-8">
        <div className="flex items-center justify-between mb-2.5 sm:mb-3 px-1">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
            Or try with 1-click test samples:
          </span>
          <span className="text-[11px] sm:text-xs font-semibold text-emerald-700">Instant Demo</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
          {/* Sample PDF */}
          <button
            onClick={handleLoadSamplePdf}
            disabled={isLoadingSample}
            className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md active:scale-[0.98] transition-all text-left flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                  Sample Invoice Contract (PDF)
                </p>
                <p className="text-[11px] text-slate-500 truncate">Has diagonal text watermark</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-2" />
          </button>

          {/* Sample JPG */}
          <button
            onClick={handleLoadSampleJpg}
            disabled={isLoadingSample}
            className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 hover:shadow-md active:scale-[0.98] transition-all text-left flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
                <ImageIcon className="w-5 h-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 group-hover:text-amber-700 transition-colors truncate">
                  Sample Photo Card (JPG)
                </p>
                <p className="text-[11px] text-slate-500 truncate">Has textured background stamp</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
}
