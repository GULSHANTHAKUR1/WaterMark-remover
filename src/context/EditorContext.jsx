import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { inpaintImage } from '../engine/inpainter';
import { exportProcessedPdf, downloadPdfBytes } from '../engine/pdfProcessor';
import { downloadCanvasImage } from '../utils/imageHelpers';
import { useAuth } from './AuthContext';
import confetti from 'canvas-confetti';

const EditorContext = createContext();
const STORAGE_KEY_SESSION = 'auramark_active_workspace_session';

export function EditorProvider({ children }) {
  const { user, addProjectToHistory, setIsAuthModalOpen } = useAuth();

  // Document metadata
  const [docFile, setDocFile] = useState(null);
  const [docType, setDocType] = useState(null);
  const [docName, setDocName] = useState('');
  
  // Multi-page state
  const [pages, setPages] = useState([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  // Selection Tools
  const [activeTool, setActiveTool] = useState('brush');
  const [brushSize, setBrushSize] = useState(28);
  const [featherRadius, setFeatherRadius] = useState(4);
  const [magicTolerance, setMagicTolerance] = useState(38);
  const [textureStrength, setTextureStrength] = useState(0.85);

  // Inpaint Mode & View Mode
  const [inpaintMode, setInpaintMode] = useState('seamless');
  const [viewMode, setViewMode] = useState('editor');
  const [splitPos, setSplitPos] = useState(50);

  // Zoom & Pan
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processProgress, setProcessProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  // Undo / Redo
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Modals
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const canvasViewportRef = useRef(null);

  /**
   * Restore workspace session on page reload
   */
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_SESSION) || localStorage.getItem(STORAGE_KEY_SESSION);
      if (saved) {
        const session = JSON.parse(saved);
        if (session && session.pages && session.pages.length > 0) {
          setDocType(session.docType);
          setDocName(session.docName);
          setCurrentPageIndex(session.currentPageIndex || 0);
          setViewMode(session.viewMode || 'editor');

          // Rebuild DOM canvases from serialized data URLs
          const restoredPages = session.pages.map((p, idx) => {
            const canvas = document.createElement('canvas');
            canvas.width = p.width;
            canvas.height = p.height;
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = () => ctx.drawImage(img, 0, 0);
            img.src = p.currentDataUrl;

            const maskCanvas = document.createElement('canvas');
            maskCanvas.width = p.width;
            maskCanvas.height = p.height;

            return {
              pageIndex: idx,
              width: p.width,
              height: p.height,
              originalWidth: p.originalWidth,
              originalHeight: p.originalHeight,
              originalDataUrl: p.originalDataUrl,
              currentDataUrl: p.currentDataUrl,
              originalCanvas: canvas,
              currentCanvas: canvas,
              maskCanvas: maskCanvas,
              hasWatermarkRemoved: p.hasWatermarkRemoved || false,
              maskDrawn: false,
            };
          });

          setPages(restoredPages);
        }
      }
    } catch (e) {
      console.error('Failed to restore active workspace:', e);
    }
  }, []);

  /**
   * Persist active workspace session so refreshing stays in workspace
   */
  useEffect(() => {
    if (pages.length > 0 && docName) {
      const sessionData = {
        docType,
        docName,
        currentPageIndex,
        viewMode,
        pages: pages.map((p) => ({
          pageIndex: p.pageIndex,
          width: p.width,
          height: p.height,
          originalWidth: p.originalWidth,
          originalHeight: p.originalHeight,
          originalDataUrl: p.originalDataUrl,
          currentDataUrl: p.currentDataUrl,
          hasWatermarkRemoved: p.hasWatermarkRemoved,
        })),
      };
      try {
        const serialized = JSON.stringify(sessionData);
        sessionStorage.setItem(STORAGE_KEY_SESSION, serialized);
        localStorage.setItem(STORAGE_KEY_SESSION, serialized);
      } catch (e) {}
    }
  }, [pages, docType, docName, currentPageIndex, viewMode]);

  /**
   * Load image into editor
   */
  const loadImageDocument = useCallback((dataUrl, name = 'document.jpg') => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);

      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = img.naturalWidth;
      maskCanvas.height = img.naturalHeight;

      const pageItem = {
        pageIndex: 0,
        width: img.naturalWidth,
        height: img.naturalHeight,
        originalDataUrl: dataUrl,
        currentDataUrl: dataUrl,
        originalCanvas: canvas,
        currentCanvas: canvas,
        maskCanvas: maskCanvas,
        hasWatermarkRemoved: false,
        maskDrawn: false,
      };

      setDocType('image');
      setDocName(name);
      setPages([pageItem]);
      setCurrentPageIndex(0);
      setUndoStack([]);
      setRedoStack([]);
      setViewMode('editor');
      setZoom(1.0);
      setPan({ x: 0, y: 0 });
    };
    img.src = dataUrl;
  }, []);

  /**
   * Load multi-page PDF into editor
   */
  const loadPdfDocument = useCallback((pdfPages, name = 'document.pdf') => {
    const loadedPages = pdfPages.map((p, idx) => {
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = p.width;
      maskCanvas.height = p.height;

      return {
        pageIndex: idx,
        width: p.width,
        height: p.height,
        originalWidth: p.originalWidth,
        originalHeight: p.originalHeight,
        originalDataUrl: p.dataUrl,
        currentDataUrl: p.dataUrl,
        originalCanvas: p.canvas,
        currentCanvas: p.canvas,
        maskCanvas: maskCanvas,
        hasWatermarkRemoved: false,
        maskDrawn: false,
      };
    });

    setDocType('pdf');
    setDocName(name);
    setPages(loadedPages);
    setCurrentPageIndex(0);
    setUndoStack([]);
    setRedoStack([]);
    setViewMode('editor');
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  }, []);

  /**
   * Reset workspace for a new file upload
   */
  const resetWorkspace = useCallback(() => {
    setPages([]);
    setDocName('');
    setDocType(null);
    sessionStorage.removeItem(STORAGE_KEY_SESSION);
    localStorage.removeItem(STORAGE_KEY_SESSION);
  }, []);

  /**
   * Clears the active mask on the current page
   */
  const clearCurrentMask = useCallback(() => {
    const currentPage = pages[currentPageIndex];
    if (!currentPage || !currentPage.maskCanvas) return;

    const ctx = currentPage.maskCanvas.getContext('2d');
    ctx.clearRect(0, 0, currentPage.maskCanvas.width, currentPage.maskCanvas.height);

    setPages((prev) => {
      const copy = [...prev];
      copy[currentPageIndex] = { ...copy[currentPageIndex], maskDrawn: false };
      return copy;
    });
  }, [pages, currentPageIndex]);

  /**
   * Apply current page's mask coordinates to all pages
   */
  const applyMaskToAllPages = useCallback(() => {
    const currentPage = pages[currentPageIndex];
    if (!currentPage || !currentPage.maskCanvas) return;

    setPages((prev) => {
      return prev.map((p, idx) => {
        if (idx === currentPageIndex) return p;
        const newMaskCanvas = document.createElement('canvas');
        newMaskCanvas.width = p.width;
        newMaskCanvas.height = p.height;
        const ctx = newMaskCanvas.getContext('2d');
        ctx.drawImage(currentPage.maskCanvas, 0, 0, p.width, p.height);

        return {
          ...p,
          maskCanvas: newMaskCanvas,
          maskDrawn: true,
        };
      });
    });
    setStatusMessage('Selection mask copied to all ' + pages.length + ' pages');
    setTimeout(() => setStatusMessage(''), 3000);
  }, [pages, currentPageIndex]);

  /**
   * Execute Inpainting & Watermark Removal
   */
  const processWatermarkRemoval = useCallback(async (processAll = false) => {
    if (pages.length === 0) return;

    setIsProcessing(true);
    setProcessProgress(10);
    setStatusMessage('Analyzing background gradient and boundary normals...');

    try {
      const pagesToProcess = processAll ? pages : [pages[currentPageIndex]];
      const updatedPages = [...pages];

      for (let i = 0; i < pagesToProcess.length; i++) {
        const page = pagesToProcess[i];
        const pageIdx = page.pageIndex;

        setProcessProgress(Math.round(((i + 0.3) / pagesToProcess.length) * 100));
        setStatusMessage(`Processing page ${pageIdx + 1} of ${pages.length}: Inpainting background...`);

        // Get source image data
        const sourceCtx = page.currentCanvas.getContext('2d', { willReadFrequently: true });
        const srcImageData = sourceCtx.getImageData(0, 0, page.width, page.height);

        // Get mask image data
        const maskCtx = page.maskCanvas.getContext('2d', { willReadFrequently: true });
        const maskImageData = maskCtx.getImageData(0, 0, page.width, page.height);

        // Run algorithm
        await new Promise((r) => setTimeout(r, 60));
        const restoredImageData = inpaintImage(srcImageData, maskImageData, {
          mode: inpaintMode,
          featherRadius,
          textureStrength,
        });

        // Save current canvas to undo stack
        setUndoStack((prev) => [...prev, { pageIndex: pageIdx, dataUrl: page.currentDataUrl }]);

        // Create new restored canvas
        const restoredCanvas = document.createElement('canvas');
        restoredCanvas.width = page.width;
        restoredCanvas.height = page.height;
        const rCtx = restoredCanvas.getContext('2d');
        rCtx.putImageData(restoredImageData, 0, 0);

        const newDataUrl = restoredCanvas.toDataURL('image/png', 0.98);

        // Clear mask canvas
        maskCtx.clearRect(0, 0, page.width, page.height);

        updatedPages[pageIdx] = {
          ...updatedPages[pageIdx],
          currentCanvas: restoredCanvas,
          currentDataUrl: newDataUrl,
          hasWatermarkRemoved: true,
          maskDrawn: false,
        };
      }

      setPages(updatedPages);
      setProcessProgress(100);
      setStatusMessage('Watermark removed seamlessly!');

      // Add to user project history in IndexedDB
      await addProjectToHistory({
        title: docName || (docType === 'pdf' ? 'Processed_Document.pdf' : 'Restored_Image.jpg'),
        type: docType,
        pagesCount: pages.length,
        watermarksRemoved: pagesToProcess.length,
        thumbnailUrl: updatedPages[0]?.currentDataUrl,
        cleanDataUrl: updatedPages[0]?.currentDataUrl,
      });

      // Switch to split slider view
      setViewMode('split');
      setSplitPos(50);

      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#10b981', '#f59e0b', '#3b82f6', '#ffffff'],
      });

      setTimeout(() => {
        setIsProcessing(false);
        setStatusMessage('');
      }, 1200);
    } catch (error) {
      console.error('Inpainting error:', error);
      setIsProcessing(false);
      setStatusMessage('Error during watermark removal');
    }
  }, [pages, currentPageIndex, inpaintMode, featherRadius, textureStrength, docName, docType, addProjectToHistory]);

  /**
   * Undo last operation
   */
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    const pageIdx = last.pageIndex;
    const currentPage = pages[pageIdx];

    if (!currentPage) return;

    setRedoStack((prev) => [...prev, { pageIndex: pageIdx, dataUrl: currentPage.currentDataUrl }]);
    setUndoStack((prev) => prev.slice(0, -1));

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = currentPage.width;
      canvas.height = currentPage.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      setPages((prev) => {
        const copy = [...prev];
        copy[pageIdx] = {
          ...copy[pageIdx],
          currentCanvas: canvas,
          currentDataUrl: last.dataUrl,
        };
        return copy;
      });
    };
    img.src = last.dataUrl;
  }, [undoStack, pages]);

  /**
   * Redo last operation
   */
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const last = redoStack[redoStack.length - 1];
    const pageIdx = last.pageIndex;
    const currentPage = pages[pageIdx];

    if (!currentPage) return;

    setUndoStack((prev) => [...prev, { pageIndex: pageIdx, dataUrl: currentPage.currentDataUrl }]);
    setRedoStack((prev) => prev.slice(0, -1));

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = currentPage.width;
      canvas.height = currentPage.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      setPages((prev) => {
        const copy = [...prev];
        copy[pageIdx] = {
          ...copy[pageIdx],
          currentCanvas: canvas,
          currentDataUrl: last.dataUrl,
        };
        return copy;
      });
    };
    img.src = last.dataUrl;
  }, [redoStack, pages]);

  /**
   * Quick export function (Free for registered users)
   */
  const triggerExport = useCallback(async (format = 'auto', quality = 'original') => {
    if (pages.length === 0) return;

    if (!user || !user.isRegistered) {
      setIsAuthModalOpen(true);
      return;
    }

    if (docType === 'pdf' || format === 'pdf') {
      setStatusMessage('Exporting clean reconstructed PDF document...');
      const pagesToExport = pages.map((p) => ({
        dataUrl: p.currentDataUrl,
        width: p.width,
        height: p.height,
        originalWidth: p.originalWidth,
        originalHeight: p.originalHeight,
      }));

      const pdfBytes = await exportProcessedPdf(pagesToExport);
      const cleanName = (docName.replace(/\.[^/.]+$/, '') || 'document') + '_clean.pdf';
      downloadPdfBytes(pdfBytes, cleanName);
      setStatusMessage('PDF Download ready!');
      setTimeout(() => setStatusMessage(''), 2500);
    } else {
      const activeCanvas = pages[currentPageIndex]?.currentCanvas;
      if (activeCanvas) {
        const ext = format === 'png' ? 'png' : 'jpg';
        const mime = format === 'png' ? 'image/png' : 'image/jpeg';
        const cleanName = (docName.replace(/\.[^/.]+$/, '') || 'image') + '_clean.' + ext;
        downloadCanvasImage(activeCanvas, cleanName, mime, 0.98);
        setStatusMessage('Image downloaded!');
        setTimeout(() => setStatusMessage(''), 2500);
      }
    }
  }, [pages, docType, docName, currentPageIndex, user, setIsAuthModalOpen]);

  return (
    <EditorContext.Provider
      value={{
        docFile,
        setDocFile,
        docType,
        docName,
        pages,
        setPages,
        currentPageIndex,
        setCurrentPageIndex,
        activeTool,
        setActiveTool,
        brushSize,
        setBrushSize,
        featherRadius,
        setFeatherRadius,
        magicTolerance,
        setMagicTolerance,
        textureStrength,
        setTextureStrength,
        inpaintMode,
        setInpaintMode,
        viewMode,
        setViewMode,
        splitPos,
        setSplitPos,
        zoom,
        setZoom,
        pan,
        setPan,
        isProcessing,
        processProgress,
        statusMessage,
        undoStack,
        redoStack,
        isExportModalOpen,
        setIsExportModalOpen,
        canvasViewportRef,
        loadImageDocument,
        loadPdfDocument,
        resetWorkspace,
        clearCurrentMask,
        applyMaskToAllPages,
        processWatermarkRemoval,
        handleUndo,
        handleRedo,
        triggerExport,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  return useContext(EditorContext);
}
