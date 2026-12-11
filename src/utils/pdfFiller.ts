import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { MappedPdfField, PdfAnalysisResult } from '../types/form';

let cachedEnglishFontBytes: ArrayBuffer | null = null;
let fontLoadPromise: Promise<void> | null = null;

async function ensureFontsLoaded(): Promise<ArrayBuffer> {
  if (!cachedEnglishFontBytes) {
    const res = await fetch('/fonts/NotoSans-Regular.ttf');
    if (!res.ok) {
      throw new Error('Could not load local NotoSans-Regular.ttf font');
    }
    cachedEnglishFontBytes = await res.arrayBuffer();
  }

  // Ensure browser document.fonts has Noto Sans Gurmukhi ready for canvas shaping
  if (!fontLoadPromise && typeof document !== 'undefined' && 'fonts' in document) {
    fontLoadPromise = Promise.all([
      document.fonts.load('400 14px "Noto Sans Gurmukhi"'),
      document.fonts.load('500 14px "Noto Sans Gurmukhi"'),
      document.fonts.ready,
    ]).then(() => undefined);
  }
  if (fontLoadPromise) {
    await fontLoadPromise;
  }

  return cachedEnglishFontBytes;
}

function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: (s: string) => number
): string[] {
  const words = text.replace(/\r?\n/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawEnglishField(
  page: PDFPage,
  font: PDFFont,
  text: string,
  x: number,
  topY: number,
  boxW: number,
  boxH: number,
  baseFontSize: number,
  maxLines: number
) {
  let fontSize = baseFontSize;
  const minFontSize = 6;
  let lines: string[] = [];

  while (fontSize >= minFontSize) {
    lines = wrapTextLines(text, boxW - 4, (s) => font.widthOfTextAtSize(s, fontSize));
    const lineHeight = fontSize * 1.18;
    if (lines.length <= maxLines && lines.length * lineHeight <= boxH + 2) {
      break;
    }
    fontSize -= 0.5;
  }

  // Clamp lines if still exceeding maxLines at minFontSize
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    const last = lines[maxLines - 1];
    if (last.length > 3) {
      lines[maxLines - 1] = `${last.slice(0, -1)}…`;
    }
  }

  const lineHeight = fontSize * 1.15;
  const pageHeight = page.getHeight();

  lines.forEach((line, idx) => {
    // pdf-lib y=0 is bottom-left; topY is distance from top edge
    const baselineFromTop = topY + fontSize + idx * lineHeight;
    const pdfY = pageHeight - baselineFromTop;
    page.drawText(line, {
      x: x + 2,
      y: pdfY,
      size: fontSize,
      font,
      color: rgb(0.05, 0.08, 0.16),
    });
  });
}

async function drawPunjabiField(
  pdfDoc: PDFDocument,
  page: PDFPage,
  text: string,
  x: number,
  topY: number,
  boxW: number,
  boxH: number,
  baseFontSize: number,
  maxLines: number
) {
  const scale = 6; // Ultra-sharp high-DPI rendering for crisp Gurmukhi output
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(20, Math.ceil(boxW * scale));
  canvas.height = Math.max(20, Math.ceil(boxH * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let fontSize = baseFontSize;
  const minFontSize = 6.5;
  let lines: string[] = [];

  while (fontSize >= minFontSize) {
    ctx.font = `500 ${fontSize * scale}px "Noto Sans Gurmukhi", "Noto Sans", sans-serif`;
    lines = wrapTextLines(text, (boxW - 4) * scale, (s) => ctx.measureText(s).width);
    const lineHeight = fontSize * 1.25;
    if (lines.length <= maxLines && lines.length * lineHeight <= boxH + 4) {
      break;
    }
    fontSize -= 0.5;
  }

  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = `500 ${fontSize * scale}px "Noto Sans Gurmukhi", "Noto Sans", sans-serif`;
  ctx.fillStyle = '#0a1124';
  ctx.textBaseline = 'alphabetic';

  const lineHeightPx = fontSize * 1.25 * scale;
  const firstBaselineY = fontSize * 1.05 * scale;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 2 * scale, firstBaselineY + idx * lineHeightPx);
  });

  const pngDataUrl = canvas.toDataURL('image/png');
  const pngBytes = await fetch(pngDataUrl).then((r) => r.arrayBuffer());
  const pngImage = await pdfDoc.embedPng(pngBytes);

  const pageHeight = page.getHeight();
  page.drawImage(pngImage, {
    x,
    y: pageHeight - topY - boxH,
    width: boxW,
    height: boxH,
  });
}

function drawCheckmark(page: PDFPage, x: number, topY: number, boxW: number, boxH: number) {
  const pageHeight = page.getHeight();
  const cx = x + boxW * 0.45;
  const cy = pageHeight - topY - boxH * 0.52;
  const size = Math.min(boxW, boxH) * 0.55;

  page.drawLine({
    start: { x: cx - size * 0.5, y: cy },
    end: { x: cx - size * 0.1, y: cy - size * 0.45 },
    thickness: 1.6,
    color: rgb(0.05, 0.08, 0.16),
  });
  page.drawLine({
    start: { x: cx - size * 0.1, y: cy - size * 0.45 },
    end: { x: cx + size * 0.65, y: cy + size * 0.5 },
    thickness: 1.6,
    color: rgb(0.05, 0.08, 0.16),
  });
}

export async function generateFilledPdf(
  originalPdfBytes: ArrayBuffer,
  mappedFields: MappedPdfField[],
  analysis?: PdfAnalysisResult | null
): Promise<Uint8Array> {
  const englishFontBytes = await ensureFontsLoaded();

  // Load a copy so originalPdfBytes remains untouched
  const pdfDoc = await PDFDocument.load(originalPdfBytes.slice(0));
  pdfDoc.registerFontkit(fontkit);
  const englishFont = await pdfDoc.embedFont(englishFontBytes);

  const pages = pdfDoc.getPages();

  for (const field of mappedFields) {
    const pageIndex = field.page - 1;
    if (pageIndex < 0 || pageIndex >= pages.length) continue;

    const page = pages[pageIndex];
    const pageWidth = page.getWidth();
    const pageHeight = page.getHeight();
    const pageCalib = analysis?.pages[pageIndex];
    const offsetX = pageCalib?.offsetX ?? 0;
    const offsetY = pageCalib?.offsetY ?? 0;

    const x = (field.box.x + offsetX) * pageWidth;
    const topY = (field.box.y + offsetY) * pageHeight;
    const boxW = field.box.width * pageWidth;
    const boxH = field.box.height * pageHeight;

    if (field.kind === 'checkbox') {
      if (field.checked) {
        drawCheckmark(page, x, topY, boxW, boxH);
      }
      continue;
    }

    const val = field.value.trim();
    if (!val) continue;

    if (field.kind === 'punjabi') {
      await drawPunjabiField(
        pdfDoc,
        page,
        val,
        x,
        topY,
        boxW,
        boxH,
        field.fontSize ?? 9.5,
        field.maxLines ?? 2
      );
    } else {
      drawEnglishField(
        page,
        englishFont,
        val,
        x,
        topY,
        boxW,
        boxH,
        field.fontSize ?? 9,
        field.maxLines ?? 1
      );
    }
  }

  return pdfDoc.save();
}
