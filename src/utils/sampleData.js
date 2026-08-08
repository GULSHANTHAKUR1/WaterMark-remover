/**
 * Generates realistic high-quality sample PDF documents and sample JPG images with authentic watermarks
 * so users can test seamless watermark removal immediately with 1 click.
 */
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

/**
 * Generates a realistic 2-page sample PDF document with diagonal "CONFIDENTIAL DRAFT" watermark
 * and subtle document table, financial numbers, and signature box.
 */
export async function createSampleWatermarkedPdf() {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // --- PAGE 1: Executive Contract / Invoice ---
  const page1 = pdfDoc.addPage([595.28, 841.89]); // A4 dimensions
  const { width: p1W, height: p1H } = page1.getSize();

  // Subtle Header Bar
  page1.drawRectangle({
    x: 40,
    y: p1H - 75,
    width: p1W - 80,
    height: 35,
    color: rgb(0.95, 0.96, 0.98),
  });

  page1.drawText('NEXUS ENTERPRISES GLOBAL - OFFICIAL AGREEMENT', {
    x: 55,
    y: p1H - 58,
    size: 11,
    font: boldFont,
    color: rgb(0.12, 0.16, 0.24),
  });

  page1.drawText('Document ID: #NEX-8849-CONF', {
    x: p1W - 220,
    y: p1H - 58,
    size: 9,
    font: font,
    color: rgb(0.4, 0.45, 0.55),
  });

  // Body content lines
  page1.drawText('MASTER SERVICES AND NON-DISCLOSURE PROPOSAL', {
    x: 40,
    y: p1H - 120,
    size: 14,
    font: boldFont,
    color: rgb(0.08, 0.1, 0.18),
  });

  page1.drawText('Date of Issue: October 24, 2026   |   Valid Through: November 30, 2026', {
    x: 40,
    y: p1H - 138,
    size: 9,
    font: font,
    color: rgb(0.45, 0.5, 0.6),
  });

  // Table header
  page1.drawRectangle({
    x: 40,
    y: p1H - 195,
    width: p1W - 80,
    height: 24,
    color: rgb(0.92, 0.94, 0.97),
  });

  page1.drawText('SERVICE DESCRIPTION', { x: 50, y: p1H - 182, size: 9, font: boldFont, color: rgb(0.15, 0.2, 0.3) });
  page1.drawText('HOURS', { x: 340, y: p1H - 182, size: 9, font: boldFont, color: rgb(0.15, 0.2, 0.3) });
  page1.drawText('RATE', { x: 420, y: p1H - 182, size: 9, font: boldFont, color: rgb(0.15, 0.2, 0.3) });
  page1.drawText('AMOUNT ($)', { x: 485, y: p1H - 182, size: 9, font: boldFont, color: rgb(0.15, 0.2, 0.3) });

  const rows = [
    { desc: 'Cloud Infrastructure Architecture & Security Audit', hours: '120 hrs', rate: '$165.00', amt: '$19,800.00' },
    { desc: 'AI Neural Model Fine-Tuning & Inpainting Pipeline', hours: '180 hrs', rate: '$195.00', amt: '$35,100.00' },
    { desc: 'Realtime WebSocket Synchronization Layer', hours: '95 hrs', rate: '$150.00', amt: '$14,250.00' },
    { desc: 'Cross-Platform UI/UX Design System Implementation', hours: '140 hrs', rate: '$140.00', amt: '$19,600.00' },
    { desc: 'Enterprise Authentication & Multi-Tenant IAM', hours: '75 hrs', rate: '$160.00', amt: '$12,000.00' },
  ];

  let currentY = p1H - 225;
  rows.forEach((row, i) => {
    if (i % 2 === 1) {
      page1.drawRectangle({
        x: 40,
        y: currentY - 6,
        width: p1W - 80,
        height: 20,
        color: rgb(0.97, 0.98, 0.99),
      });
    }
    page1.drawText(row.desc, { x: 50, y: currentY, size: 8.5, font: font, color: rgb(0.2, 0.25, 0.35) });
    page1.drawText(row.hours, { x: 340, y: currentY, size: 8.5, font: font, color: rgb(0.3, 0.35, 0.45) });
    page1.drawText(row.rate, { x: 420, y: currentY, size: 8.5, font: font, color: rgb(0.3, 0.35, 0.45) });
    page1.drawText(row.amt, { x: 485, y: currentY, size: 8.5, font: boldFont, color: rgb(0.1, 0.15, 0.25) });
    currentY -= 26;
  });

  // Total summary box
  page1.drawRectangle({
    x: p1W - 230,
    y: currentY - 50,
    width: 190,
    height: 40,
    color: rgb(0.93, 0.95, 0.98),
  });
  page1.drawText('TOTAL BALANCE DUE:', { x: p1W - 220, y: currentY - 32, size: 9, font: font, color: rgb(0.3, 0.35, 0.45) });
  page1.drawText('$100,750.00 USD', { x: p1W - 220, y: currentY - 45, size: 12, font: boldFont, color: rgb(0.08, 0.25, 0.6) });

  // Paragraph text
  page1.drawText('TERMS & CONDITIONS:', { x: 40, y: currentY - 85, size: 9, font: boldFont, color: rgb(0.2, 0.25, 0.35) });
  page1.drawText('All intellectual property and code artifacts created under this agreement remain strictly confidential.', {
    x: 40, y: currentY - 100, size: 8, font: font, color: rgb(0.4, 0.45, 0.55),
  });
  page1.drawText('Payment is net 30 upon client acceptance of production deliverables and test suites.', {
    x: 40, y: currentY - 114, size: 8, font: font, color: rgb(0.4, 0.45, 0.55),
  });

  // --- DIAGONAL WATERMARK OVERLAY (PAGE 1) ---
  page1.drawText('CONFIDENTIAL DRAFT', {
    x: 100,
    y: 360,
    size: 44,
    font: boldFont,
    color: rgb(0.85, 0.2, 0.2),
    opacity: 0.28,
    rotate: { type: 'degrees', angle: 35 },
  });

  page1.drawText('DO NOT DISTRIBUTE - SAMPLE COPY', {
    x: 130,
    y: 310,
    size: 16,
    font: boldFont,
    color: rgb(0.85, 0.2, 0.2),
    opacity: 0.24,
    rotate: { type: 'degrees', angle: 35 },
  });

  // --- PAGE 2: Specifications & Signatures ---
  const page2 = pdfDoc.addPage([595.28, 841.89]);
  const { width: p2W, height: p2H } = page2.getSize();

  page2.drawText('SECTION 2: DELIVERABLE TIMELINES & SIGN-OFF', {
    x: 40,
    y: p2H - 80,
    size: 13,
    font: boldFont,
    color: rgb(0.12, 0.16, 0.24),
  });

  page2.drawText('Milestone 1: Prototype Inpainting Engine Deployment (Sprint 1-2)', {
    x: 40, y: p2H - 120, size: 9, font: boldFont, color: rgb(0.2, 0.25, 0.35),
  });
  page2.drawText('Includes automated boundary gradient interpolation and bilateral seam feathering.', {
    x: 40, y: p2H - 135, size: 8.5, font: font, color: rgb(0.4, 0.45, 0.55),
  });

  page2.drawText('Milestone 2: Multi-Page PDF Engine with Vector Reconstitution', {
    x: 40, y: p2H - 170, size: 9, font: boldFont, color: rgb(0.2, 0.25, 0.35),
  });
  page2.drawText('Guarantees 300 DPI high-resolution export without pixelation or harsh color patches.', {
    x: 40, y: p2H - 185, size: 8.5, font: font, color: rgb(0.4, 0.45, 0.55),
  });

  // Signatures boxes
  page2.drawRectangle({ x: 40, y: 150, width: 220, height: 75, color: rgb(0.97, 0.98, 0.99), borderWidth: 1, borderColor: rgb(0.85, 0.88, 0.92) });
  page2.drawText('AUTHORIZED SIGNATURE (VENDOR)', { x: 50, y: 210, size: 8, font: boldFont, color: rgb(0.3, 0.35, 0.45) });
  page2.drawText('Dr. Elena Rostova, VP Engineering', { x: 50, y: 165, size: 8.5, font: font, color: rgb(0.15, 0.2, 0.3) });

  page2.drawRectangle({ x: p2W - 260, y: 150, width: 220, height: 75, color: rgb(0.97, 0.98, 0.99), borderWidth: 1, borderColor: rgb(0.85, 0.88, 0.92) });
  page2.drawText('AUTHORIZED SIGNATURE (CLIENT)', { x: p2W - 250, y: 210, size: 8, font: boldFont, color: rgb(0.3, 0.35, 0.45) });
  page2.drawText('Accepted and Agreed', { x: p2W - 250, y: 165, size: 8.5, font: font, color: rgb(0.15, 0.2, 0.3) });

  // Page 2 watermark
  page2.drawText('CONFIDENTIAL DRAFT', {
    x: 100,
    y: 360,
    size: 44,
    font: boldFont,
    color: rgb(0.85, 0.2, 0.2),
    opacity: 0.28,
    rotate: { type: 'degrees', angle: 35 },
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Generates a realistic high-definition JPG data URL with fine background gradients,
 * realistic textures, and a semi-transparent watermark stamp.
 */
export function createSampleWatermarkedJpg() {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Draw rich multi-color background gradient with depth
  const grad = ctx.createRadialGradient(480, 320, 50, 480, 320, 600);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#080d1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw subtle geometric & architectural shapes in background to test texture blending
  ctx.fillStyle = 'rgba(99, 102, 241, 0.07)';
  ctx.beginPath();
  ctx.arc(280, 220, 180, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(6, 182, 212, 0.06)';
  ctx.beginPath();
  ctx.arc(680, 380, 220, 0, Math.PI * 2);
  ctx.fill();

  // Subtle grid lines (proves inpainting reconstructs line continuity)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Draw an elegant center card / certificate content
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(140, 100, 680, 440, 20);
  ctx.fill();
  ctx.stroke();

  // Card Header & Details
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AURORA GLOBAL PHOTOGRAPHY', 180, 170);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px Inter, sans-serif';
  ctx.fillText('Original Architectural Master File • 4K HDR High-Dynamic Render', 180, 205);

  // Decorative photo placeholder landscape inside card
  const imgGrad = ctx.createLinearGradient(180, 230, 780, 430);
  imgGrad.addColorStop(0, '#3b82f6');
  imgGrad.addColorStop(0.5, '#8b5cf6');
  imgGrad.addColorStop(1, '#ec4899');
  ctx.fillStyle = imgGrad;
  ctx.beginPath();
  ctx.roundRect(180, 230, 600, 200, 12);
  ctx.fill();

  // Mountains / Landscape silhouette inside preview
  ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
  ctx.beginPath();
  ctx.moveTo(180, 430);
  ctx.lineTo(320, 310);
  ctx.lineTo(440, 370);
  ctx.lineTo(580, 290);
  ctx.lineTo(720, 390);
  ctx.lineTo(780, 360);
  ctx.lineTo(780, 430);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 13px Inter, sans-serif';
  ctx.fillText('License Type: Premium Creative License • Resolution: 3840 x 2160', 180, 490);

  // --- BIG WATERMARK OVERLAY TO TEST INPAINTING ---
  // Semi-transparent diagonal text stamp
  ctx.save();
  ctx.translate(480, 330);
  ctx.rotate(-22 * Math.PI / 180);

  // Watermark badge background
  ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-240, -45, 480, 90, 14);
  ctx.fill();
  ctx.stroke();

  // Watermark text
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ SHUTTERSTOCK PREVIEW ★', 0, -2);
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = '500 14px Inter, sans-serif';
  ctx.fillText('PROTECTED WATERMARK • UNAUTHORIZED USE PROHIBITED', 0, 24);
  ctx.restore();

  // Small corner watermark
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = 'bold 16px Inter, sans-serif';
  ctx.fillText('© 2026 AURORA LICENSING', 620, 525);

  return canvas.toDataURL('image/jpeg', 0.95);
}
