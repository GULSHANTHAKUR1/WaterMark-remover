import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';

// Configure pdfjs worker using standard CDN worker matching version or local fallback
if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
}

/**
 * Loads a PDF file with instant page-1 streaming and background page rendering
 * @param {File|ArrayBuffer|string} source - PDF file or URL
 * @param {number} scale - Render scale (default 2.0 for high DPI)
 * @param {Function} onFirstPageReady - Callback when page 1 is ready immediately
 * @returns {Promise<{numPages: number, pages: Array, pdfDocument: any}>}
 */
export async function loadPdfPages(source, scale = 2.0, onFirstPageReady = null) {
  try {
    let data;
    if (source instanceof File || source instanceof Blob) {
      data = await source.arrayBuffer();
    } else if (typeof source === 'string' && source.startsWith('data:')) {
      const base64 = source.split(',')[1];
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      data = bytes.buffer;
    } else if (typeof source === 'string') {
      const response = await fetch(source);
      data = await response.arrayBuffer();
    } else {
      data = source;
    }

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(data),
      cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
      cMapPacked: true,
    });

    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const pages = [];

    // Render Page 1 first for instant 0ms mount
    const page1 = await pdf.getPage(1);
    const viewport1 = page1.getViewport({ scale });

    const canvas1 = document.createElement('canvas');
    canvas1.width = Math.round(viewport1.width);
    canvas1.height = Math.round(viewport1.height);
    const ctx1 = canvas1.getContext('2d', { willReadFrequently: true });

    await page1.render({
      canvasContext: ctx1,
      viewport: viewport1,
    }).promise;

    const dataUrl1 = canvas1.toDataURL('image/jpeg', 0.92);
    pages.push({
      pageNumber: 1,
      width: viewport1.width,
      height: viewport1.height,
      originalWidth: viewport1.width / scale,
      originalHeight: viewport1.height / scale,
      dataUrl: dataUrl1,
      canvas: canvas1,
    });

    if (onFirstPageReady) {
      onFirstPageReady([...pages], numPages);
    }

    // Render remaining pages in micro-tasks without blocking the UI
    for (let pageNum = 2; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      await page.render({
        canvasContext: ctx,
        viewport: viewport,
      }).promise;

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      pages.push({
        pageNumber: pageNum,
        width: viewport.width,
        height: viewport.height,
        originalWidth: viewport.width / scale,
        originalHeight: viewport.height / scale,
        dataUrl,
        canvas,
      });
    }

    return {
      numPages,
      pages,
      pdfDocument: pdf,
    };
  } catch (error) {
    console.error('Error rendering PDF:', error);
    throw error;
  }
}

/**
 * Reconstructs a clean multi-page PDF document from an array of processed page canvas elements or data URLs
 */
export async function exportProcessedPdf(processedPages) {
  try {
    const pdfDoc = await PDFDocument.create();

    for (const pageInfo of processedPages) {
      const isPng = pageInfo.dataUrl.startsWith('data:image/png');
      const base64Data = pageInfo.dataUrl.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      let pdfImage;
      if (isPng) {
        pdfImage = await pdfDoc.embedPng(bytes);
      } else {
        pdfImage = await pdfDoc.embedJpg(bytes);
      }

      const targetWidth = pageInfo.originalWidth || pageInfo.width / 2;
      const targetHeight = pageInfo.originalHeight || pageInfo.height / 2;

      const page = pdfDoc.addPage([targetWidth, targetHeight]);
      page.drawImage(pdfImage, {
        x: 0,
        y: 0,
        width: targetWidth,
        height: targetHeight,
      });
    }

    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
  } catch (error) {
    console.error('Error generating reconstructed PDF:', error);
    throw error;
  }
}

/**
 * Helper to download PDF bytes as a file
 */
export function downloadPdfBytes(pdfBytes, filename = 'restored_document.pdf') {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
