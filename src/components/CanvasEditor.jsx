import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useEditor } from '../context/EditorContext';
import { ZoomIn, ZoomOut, Maximize2, Sparkles, StretchHorizontal } from 'lucide-react';

export default function CanvasEditor() {
  const {
    pages,
    currentPageIndex,
    activeTool,
    brushSize,
    viewMode,
    splitPos,
    setSplitPos,
    zoom,
    setZoom,
    pan,
    setPan,
    isProcessing,
  } = useEditor();

  const containerRef = useRef(null);
  const imageCanvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const splitContainerRef = useRef(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [rectStart, setRectStart] = useState(null);
  const [rectCurrent, setRectCurrent] = useState(null);
  const [drawPoints, setDrawPoints] = useState([]);
  const [isHoveringCanvas, setIsHoveringCanvas] = useState(false);

  // Multi-touch tracking for pinch-zoom and 2-finger pan
  const activePointersRef = useRef(new Map());
  const pinchStartDistanceRef = useRef(0);
  const pinchStartZoomRef = useRef(1.0);
  const pinchStartMidpointRef = useRef({ x: 0, y: 0 });
  const pinchStartPanRef = useRef({ x: 0, y: 0 });
  const isPinchingRef = useRef(false);
  const lastPointRef = useRef(null);

  const currentPage = pages[currentPageIndex];

  // Auto-fit zoom so the full image/slide is 100% visible on any screen
  const fitToScreen = useCallback(() => {
    if (!containerRef.current || !currentPage) return;
    const container = containerRef.current.getBoundingClientRect();
    const isMobile = window.innerWidth < 640;
    const paddingX = isMobile ? 24 : 56;
    const paddingY = isMobile ? 80 : 56; // Allow room for bottom toolbar on mobile
    const availableW = Math.max(160, container.width - paddingX);
    const availableH = Math.max(160, container.height - paddingY);

    if (currentPage.width > 0 && currentPage.height > 0) {
      const scaleW = availableW / currentPage.width;
      const scaleH = availableH / currentPage.height;
      const fitZoom = Math.min(scaleW, scaleH, 1.0);
      setZoom(Math.max(0.1, Number(fitZoom.toFixed(3))));
      setPan({ x: 0, y: 0 });
    }
  }, [currentPage, setZoom, setPan]);

  // Fit Width
  const fitToWidth = useCallback(() => {
    if (!containerRef.current || !currentPage) return;
    const container = containerRef.current.getBoundingClientRect();
    const isMobile = window.innerWidth < 640;
    const availableW = Math.max(160, container.width - (isMobile ? 24 : 48));
    if (currentPage.width > 0) {
      const scaleW = availableW / currentPage.width;
      setZoom(Math.max(0.1, Number(scaleW.toFixed(3))));
      setPan({ x: 0, y: 0 });
    }
  }, [currentPage, setZoom, setPan]);

  // Auto-fit whenever page changes or window resizes
  useEffect(() => {
    const timer = setTimeout(() => {
      fitToScreen();
    }, 40);

    const handleResize = () => {
      fitToScreen();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [currentPageIndex, pages.length, fitToScreen]);

  // Render current canvas and mask canvas whenever page or viewMode changes
  useEffect(() => {
    if (!currentPage) return;

    const renderCanvas = () => {
      if (imageCanvasRef.current) {
        const imgCanvas = imageCanvasRef.current;
        imgCanvas.width = currentPage.width;
        imgCanvas.height = currentPage.height;
        const imgCtx = imgCanvas.getContext('2d');
        imgCtx.drawImage(currentPage.currentCanvas, 0, 0);
      }

      if (maskCanvasRef.current) {
        const mCanvas = maskCanvasRef.current;
        mCanvas.width = currentPage.width;
        mCanvas.height = currentPage.height;
        const mCtx = mCanvas.getContext('2d');
        mCtx.drawImage(currentPage.maskCanvas, 0, 0);
      }
    };

    renderCanvas();
    const timer = setTimeout(renderCanvas, 30);
    return () => clearTimeout(timer);
  }, [currentPage, currentPageIndex, viewMode, currentPage?.currentDataUrl]);

  // Convert client mouse/touch coordinates to canvas pixel space
  const getCanvasCoords = useCallback((clientX, clientY) => {
    if (!imageCanvasRef.current || !currentPage) return { x: 0, y: 0 };
    const rect = imageCanvasRef.current.getBoundingClientRect();
    const scaleX = currentPage.width / rect.width;
    const scaleY = currentPage.height / rect.height;
    return {
      x: Math.max(0, Math.min(currentPage.width, Math.round((clientX - rect.left) * scaleX))),
      y: Math.max(0, Math.min(currentPage.height, Math.round((clientY - rect.top) * scaleY))),
    };
  }, [currentPage]);

  // Paint a stroke onto both canvases
  const drawMaskStroke = useCallback((p1, p2, isErase = false) => {
    if (!maskCanvasRef.current || !currentPage) return;
    const mCtx = maskCanvasRef.current.getContext('2d');
    const targetCtx = currentPage.maskCanvas.getContext('2d');

    [mCtx, targetCtx].forEach((c) => {
      c.save();
      c.lineWidth = brushSize;
      c.lineCap = 'round';
      c.lineJoin = 'round';

      if (isErase) {
        c.globalCompositeOperation = 'destination-out';
        c.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        c.globalCompositeOperation = 'source-over';
        c.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      }

      c.beginPath();
      c.moveTo(p1.x, p1.y);
      c.lineTo(p2.x, p2.y);
      c.stroke();
      c.restore();
    });
  }, [brushSize, currentPage]);

  // Paint a point onto both canvases
  const drawMaskPoint = useCallback((p, isErase = false) => {
    if (!maskCanvasRef.current || !currentPage) return;
    const mCtx = maskCanvasRef.current.getContext('2d');
    const targetCtx = currentPage.maskCanvas.getContext('2d');

    [mCtx, targetCtx].forEach((c) => {
      c.save();
      if (isErase) {
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = 'rgba(0,0,0,1)';
      } else {
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = 'rgba(239, 68, 68, 0.8)';
      }

      c.beginPath();
      c.arc(p.x, p.y, brushSize / 2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
  }, [brushSize, currentPage]);

  // Multi-touch Helper: calculate distance between two touch points
  const getDistance = (p1, p2) => {
    return Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);
  };

  // Multi-touch Helper: calculate midpoint between two touch points
  const getMidpoint = (p1, p2) => {
    return {
      x: (p1.clientX + p2.clientX) / 2,
      y: (p1.clientY + p2.clientY) / 2,
    };
  };

  // Pointer down with multi-touch recognition
  const handlePointerDown = (e) => {
    if (!currentPage || isProcessing) return;

    activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });

    // Handle 2-finger multi-touch pinch / pan
    if (activePointersRef.current.size === 2) {
      isPinchingRef.current = true;
      setIsDrawing(false);
      setRectStart(null);
      setRectCurrent(null);
      setDrawPoints([]);

      const pts = Array.from(activePointersRef.current.values());
      pinchStartDistanceRef.current = getDistance(pts[0], pts[1]);
      pinchStartZoomRef.current = zoom;
      pinchStartMidpointRef.current = getMidpoint(pts[0], pts[1]);
      pinchStartPanRef.current = { ...pan };
      return;
    }

    if (activePointersRef.current.size > 2) return;

    if (e.target && e.target.setPointerCapture) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (err) {}
    }

    if (e.button === 1 || activeTool === 'pan' || e.spaceKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    const coords = getCanvasCoords(e.clientX, e.clientY);

    if (activeTool === 'brush' || activeTool === 'eraser') {
      setIsDrawing(true);
      lastPointRef.current = coords;
      drawMaskPoint(coords, activeTool === 'eraser');
    } else if (activeTool === 'rect') {
      setIsDrawing(true);
      setRectStart(coords);
      setRectCurrent(coords);
    } else if (activeTool === 'draw') {
      setIsDrawing(true);
      setDrawPoints([coords]);
    }
  };

  // Pointer move with pinch-to-zoom and two-finger panning
  const handlePointerMove = (e) => {
    if (!currentPage) return;

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    }

    // Process 2-finger pinch zoom & pan
    if (activePointersRef.current.size === 2 && isPinchingRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const currentDist = getDistance(pts[0], pts[1]);
      const currentMid = getMidpoint(pts[0], pts[1]);

      if (pinchStartDistanceRef.current > 0) {
        const factor = currentDist / pinchStartDistanceRef.current;
        const newZoom = Math.max(0.1, Math.min(3.5, Number((pinchStartZoomRef.current * factor).toFixed(3))));
        setZoom(newZoom);

        const deltaX = currentMid.x - pinchStartMidpointRef.current.x;
        const deltaY = currentMid.y - pinchStartMidpointRef.current.y;
        setPan({
          x: pinchStartPanRef.current.x + deltaX,
          y: pinchStartPanRef.current.y + deltaY,
        });
      }
      return;
    }

    const coords = getCanvasCoords(e.clientX, e.clientY);
    setMousePos({ x: e.clientX, y: e.clientY });

    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }

    if (!isDrawing || isPinchingRef.current) return;

    if (activeTool === 'brush' || activeTool === 'eraser') {
      if (lastPointRef.current) {
        drawMaskStroke(lastPointRef.current, coords, activeTool === 'eraser');
        lastPointRef.current = coords;
      }
    } else if (activeTool === 'rect') {
      setRectCurrent(coords);
    } else if (activeTool === 'draw') {
      setDrawPoints((prev) => [...prev, coords]);
    }
  };

  // Pointer up
  const handlePointerUp = (e) => {
    activePointersRef.current.delete(e.pointerId);

    if (activePointersRef.current.size < 2) {
      isPinchingRef.current = false;
    }

    if (e.target && e.target.releasePointerCapture) {
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    if (isPanning) {
      setIsPanning(false);
    }

    if (isDrawing && activeTool === 'rect' && rectStart && rectCurrent && currentPage && !isPinchingRef.current) {
      const x = Math.min(rectStart.x, rectCurrent.x);
      const y = Math.min(rectStart.y, rectCurrent.y);
      const w = Math.abs(rectCurrent.x - rectStart.x);
      const h = Math.abs(rectCurrent.y - rectStart.y);

      if (w > 2 && h > 2) {
        const mCtx = maskCanvasRef.current.getContext('2d');
        const targetCtx = currentPage.maskCanvas.getContext('2d');

        [mCtx, targetCtx].forEach((c) => {
          c.save();
          c.globalCompositeOperation = 'source-over';
          c.fillStyle = 'rgba(239, 68, 68, 0.8)';
          c.fillRect(x, y, w, h);
          c.restore();
        });
      }
      setRectStart(null);
      setRectCurrent(null);
    }

    // Draw / Lasso tool fills the drawn enclosed outline
    if (isDrawing && activeTool === 'draw' && drawPoints.length > 2 && currentPage && !isPinchingRef.current) {
      const mCtx = maskCanvasRef.current.getContext('2d');
      const targetCtx = currentPage.maskCanvas.getContext('2d');

      [mCtx, targetCtx].forEach((c) => {
        c.save();
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = 'rgba(239, 68, 68, 0.8)';
        c.strokeStyle = 'rgba(239, 68, 68, 0.9)';
        c.lineWidth = Math.max(4, brushSize / 2);
        c.lineJoin = 'round';
        c.lineCap = 'round';

        c.beginPath();
        c.moveTo(drawPoints[0].x, drawPoints[0].y);
        for (let i = 1; i < drawPoints.length; i++) {
          c.lineTo(drawPoints[i].x, drawPoints[i].y);
        }
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      });
      setDrawPoints([]);
    }

    setIsDrawing(false);
    lastPointRef.current = null;
  };

  // Split slider drag with touch support
  const handleSplitDrag = (e) => {
    if (!splitContainerRef.current) return;
    const rect = splitContainerRef.current.getBoundingClientRect();
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setSplitPos(pct);
  };

  if (!currentPage) return null;

  return (
    <div
      ref={containerRef}
      className="relative flex-1 h-full w-full overflow-hidden canvas-grid-light flex items-center justify-center select-none p-2 sm:p-4 cursor-crosshair touch-none-all"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerEnter={() => setIsHoveringCanvas(true)}
      onPointerLeave={() => {
        setIsHoveringCanvas(false);
        setIsDrawing(false);
      }}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const factor = e.deltaY > 0 ? 0.9 : 1.1;
          setZoom((prev) => Math.max(0.1, Math.min(3.5, prev * factor)));
        }
      }}
    >
      {/* Zoom / Full Page View Controls (Placed neatly at Top-Right so it never overlaps Toolbar) */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1 p-1 rounded-xl floating-glass-dock shadow-md border border-slate-200 cursor-default">
        <button
          onClick={() => setZoom((z) => Math.max(0.1, Number((z - 0.1).toFixed(2))))}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-700 px-1 min-w-[32px] sm:min-w-[38px] text-center">
          {Math.round(zoom * 100)}%
        </span>

        <button
          onClick={() => setZoom((z) => Math.min(3.0, Number((z + 0.1).toFixed(2))))}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        {/* Fit Full Page */}
        <button
          onClick={fitToScreen}
          className="px-2 sm:px-2.5 h-7 rounded-lg flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors ml-0.5"
          title="Fit full page to screen"
        >
          <Maximize2 className="w-3 h-3 text-emerald-600" />
          <span className="hidden sm:inline">Fit Page</span>
        </button>

        {/* Fit Width */}
        <button
          onClick={fitToWidth}
          className="px-2 h-7 rounded-lg flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          title="Fit full width"
        >
          <StretchHorizontal className="w-3 h-3 text-slate-500" />
          <span className="hidden sm:inline">Width</span>
        </button>
      </div>

      {/* Main Canvas Viewport (Editor Mode) */}
      {viewMode === 'editor' ? (
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            width: currentPage.width,
            height: currentPage.height,
            transition: isPanning || isPinchingRef.current ? 'none' : 'transform 0.05s ease-out',
          }}
          className="relative shadow-2xl rounded-lg overflow-hidden border border-slate-300 bg-white flex-shrink-0 cursor-crosshair touch-none"
        >
          {/* Base Image Canvas */}
          <canvas 
            ref={imageCanvasRef} 
            className="block max-w-none"
            style={{ width: currentPage.width, height: currentPage.height }}
          />

          {/* Mask Layer */}
          <canvas
            ref={maskCanvasRef}
            className="absolute inset-0 pointer-events-none block max-w-none"
            style={{ width: currentPage.width, height: currentPage.height }}
          />

          {/* Active Rectangle Drag Preview */}
          {isDrawing && activeTool === 'rect' && rectStart && rectCurrent && (
            <div
              style={{
                left: `${Math.min(rectStart.x, rectCurrent.x)}px`,
                top: `${Math.min(rectStart.y, rectCurrent.y)}px`,
                width: `${Math.abs(rectCurrent.x - rectStart.x)}px`,
                height: `${Math.abs(rectCurrent.y - rectStart.y)}px`,
              }}
              className="absolute border-2 border-dashed border-red-500 bg-red-500/30 pointer-events-none"
            />
          )}

          {/* Active Draw / Lasso Outline Preview */}
          {isDrawing && activeTool === 'draw' && drawPoints.length > 1 && (
            <svg
              className="absolute inset-0 pointer-events-none w-full h-full"
              style={{ width: currentPage.width, height: currentPage.height }}
            >
              <polygon
                points={drawPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="rgba(239, 68, 68, 0.3)"
                stroke="rgba(239, 68, 68, 0.9)"
                strokeWidth="3"
                strokeDasharray="4 4"
              />
            </svg>
          )}
        </div>
      ) : (
        /* Split Comparison Slider Mode */
        <div
          ref={splitContainerRef}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            width: currentPage.width,
            height: currentPage.height,
          }}
          className="relative shadow-2xl rounded-lg overflow-hidden border border-slate-300 bg-white cursor-ew-resize select-none flex-shrink-0 touch-none"
          onMouseMove={(e) => e.buttons === 1 && handleSplitDrag(e)}
          onTouchMove={handleSplitDrag}
          onTouchStart={handleSplitDrag}
        >
          {/* Right: Clean Inpainted Image */}
          <img
            src={currentPage.currentDataUrl}
            alt="Watermark Removed"
            className="block max-w-none pointer-events-none select-none"
            style={{ width: currentPage.width, height: currentPage.height }}
          />

          {/* Left: Original with Watermark */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ width: `${splitPos}%` }}
          >
            <img
              src={currentPage.originalDataUrl}
              alt="Original Watermark"
              className="block max-w-none pointer-events-none select-none"
              style={{ width: currentPage.width, height: currentPage.height }}
            />
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/90 shadow text-[10px] sm:text-[11px] font-bold text-rose-600 border border-rose-200">
              Original
            </div>
          </div>

          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/90 shadow text-[10px] sm:text-[11px] font-bold text-emerald-700 border border-emerald-200 flex items-center gap-1 pointer-events-none">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            <span className="text-[10px] sm:text-[11px]">Clean</span>
          </div>

          {/* Draggable Divider */}
          <div
            style={{ left: `${splitPos}%` }}
            className="absolute top-0 bottom-0 w-1 bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)] cursor-ew-resize"
          >
            <div className="slider-handle-light">
              <div className="flex items-center gap-0.5">
                <div className="w-1 h-3 rounded-full bg-emerald-600" />
                <div className="w-1 h-3 rounded-full bg-emerald-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Brush Cursor Indicator */}
      {viewMode === 'editor' && isHoveringCanvas && (activeTool === 'brush' || activeTool === 'eraser') && (
        <div
          style={{
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
            width: `${brushSize * zoom}px`,
            height: `${brushSize * zoom}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className={`pointer-events-none fixed rounded-full border-2 transition-transform duration-75 z-50 ${
            activeTool === 'eraser'
              ? 'border-slate-600 bg-slate-400/20 shadow-md'
              : 'border-red-500 bg-red-500/25 shadow-md'
          }`}
        />
      )}
    </div>
  );
}
