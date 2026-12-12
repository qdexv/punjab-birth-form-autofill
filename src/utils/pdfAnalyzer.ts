import * as pdfjsLib from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { createWorker } from 'tesseract.js';
import type { FormType, PageAnalysis, PdfAnalysisResult } from '../types/form';

// Configure pdf.js worker for Vite bundling
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface AnalyzeProgress {
  stage: 'reading' | 'extracting' | 'ocr' | 'done';
  currentPage: number;
  totalPages: number;
  message: string;
}

interface AnchorRef {
  pattern: RegExp;
  expectedX: number;
  expectedY: number;
}

const PAGE_ANCHORS_7P: Record<number, AnchorRef> = {
  1: { pattern: /1\.\s*Name/i, expectedX: 0.075, expectedY: 0.346 },
  2: { pattern: /24\.\s*Child/i, expectedX: 0.075, expectedY: 0.118 },
  3: { pattern: /39\s*\.\s*Information/i, expectedX: 0.072, expectedY: 0.258 },
  4: { pattern: /Declaration/i, expectedX: 0.095, expectedY: 0.365 },
  5: { pattern: /Witness\s*1/i, expectedX: 0.088, expectedY: 0.217 },
  6: { pattern: /Self-Declaration/i, expectedX: 0.44, expectedY: 0.118 },
  7: { pattern: /10\.\s*/, expectedX: 0.06, expectedY: 0.11 },
};

const PAGE_ANCHORS_3P: Record<number, AnchorRef> = {
  1: { pattern: /1\.\s*Name/i, expectedX: 0.059, expectedY: 0.325 },
  2: { pattern: /27\.\s*Name/i, expectedX: 0.060, expectedY: 0.128 },
  3: { pattern: /44\.\s*Name/i, expectedX: 0.060, expectedY: 0.205 },
};

function extractDetectedLabels(texts: string[]): string[] {
  const joined = texts.join(' ');
  const labels: string[] = [];
  const labelPatterns: Array<[string, RegExp]> = [
    ['Applicant Personal Details (Part 1)', /Personal Data of Applicant|ਬਿਨੈਕਾਰ ਦਾ ਵੇਰਵਾ/i],
    ['Service & Beneficiary Details (Part 2)', /Service Details|ਸੇਵਾ ਦਾ ਵੇਰਵਾ/i],
    ['Child & Parents Details (24-37)', /Child's mother name|ਬੱਚੇ ਦੀ ਮਾਤਾ ਦਾ ਨਾਂ/i],
    ['Place of Birth Details (38)', /Place of Birth details|ਜਨਮ ਅਸਥਾਨ/i],
    ['Informant & NAC Details (39-41)', /Information provider|Non availability certificate|ਗੈਰ ਉਪਲੱਬਧਤਾ/i],
    ['Required Documents Checklist (Part 3)', /List of Required Documents|ਜ਼ਰੂਰੀ ਦਸਤਾਵੇਜਾਂ ਦੀ ਸੂਚੀ/i],
    ['Declaration (Page 4)', /Declaration|ਘੋਸ਼ਣਾ/i],
    ['Witnesses of Credible Persons (Page 5)', /Witness of two Credible Persons|ਜਿੰਮੇਵਾਰ ਵਿਅਕਤੀਆਂ ਦੀ ਗਵਾਹੀ/i],
    ['Self-Declaration (Page 6-7)', /Self-Declaration|ਸਵੈ ਘੋਸ਼ਣਾ/i],
  ];

  for (const [label, regex] of labelPatterns) {
    if (regex.test(joined)) {
      labels.push(label);
    }
  }
  return labels;
}

export async function analyzePdfFile(
  bytes: ArrayBuffer,
  fileName: string,
  onProgress?: (progress: AnalyzeProgress) => void
): Promise<PdfAnalysisResult> {
  // Clone buffer so pdfjs worker transfer doesn't detach the caller's copy
  const bufferCopy = bytes.slice(0);
  const loadingTask = pdfjsLib.getDocument({ data: bufferCopy });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  onProgress?.({
    stage: 'reading',
    currentPage: 0,
    totalPages: pageCount,
    message: `Loaded ${pageCount}-page PDF. Checking form fields and text layers...`,
  });

  // Check AcroForm fields if any exist
  let acroFormFieldNames: string[] = [];
  try {
    const fieldObjects = await pdf.getFieldObjects();
    if (fieldObjects) {
      acroFormFieldNames = Object.keys(fieldObjects);
    }
  } catch {
    acroFormFieldNames = [];
  }

  const pages: PageAnalysis[] = [];
  let ocrWorker: Awaited<ReturnType<typeof createWorker>> | null = null;
  let anyScanned = false;

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    onProgress?.({
      stage: 'extracting',
      currentPage: pageNum,
      totalPages: pageCount,
      message: `Analyzing page ${pageNum} of ${pageCount}...`,
    });

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.5 });
    const rawViewport = page.getViewport({ scale: 1.0 });

    // Render page to canvas for preview & possible OCR
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }
    const previewDataUrl = canvas.toDataURL('image/png');

    // Extract text layer
    const textContent = await page.getTextContent();
    const textItems = textContent.items.filter(
      (item): item is TextItem => 'str' in item && item.str.trim().length > 0
    );

    let usedOcr = false;
    let ocrConfidence: number | undefined;
    let pageTexts = textItems.map((t) => t.str);

    // Anchor calibration from PDF text layer
    let offsetX = 0;
    let offsetY = 0;
    const anchorMap = pageCount === 3 ? PAGE_ANCHORS_3P : PAGE_ANCHORS_7P;
    const anchor = anchorMap[pageNum];
    if (anchor && textItems.length > 0) {
      const match = textItems.find((t) => anchor.pattern.test(t.str));
      if (match && match.transform) {
        const normX = match.transform[4] / rawViewport.width;
        const normY = 1 - match.transform[5] / rawViewport.height;
        const dx = normX - anchor.expectedX;
        const dy = normY - anchor.expectedY;
        // Clamp calibration to reasonable margin shift (±0.04)
        if (Math.abs(dx) < 0.04) offsetX = dx;
        if (Math.abs(dy) < 0.04) offsetY = dy;
      }
    }

    // Fallback to Tesseract OCR if scanned (no/minimal text layer)
    if (textItems.length < 15) {
      anyScanned = true;
      usedOcr = true;
      onProgress?.({
        stage: 'ocr',
        currentPage: pageNum,
        totalPages: pageCount,
        message: `Scanned page ${pageNum} detected — running local OCR (English + Punjabi)...`,
      });

      try {
        if (!ocrWorker) {
          ocrWorker = await createWorker(['eng', 'pan']);
        }
        const ocrResult = await ocrWorker.recognize(canvas);
        ocrConfidence = ocrResult.data.confidence;
        const ocrText = ocrResult.data.text || '';
        pageTexts = ocrText.split(/\r?\n/).filter((l) => l.trim().length > 0);
      } catch {
        // If Punjabi traineddata fails to load offline, fallback to English OCR
        try {
          if (ocrWorker) {
            await ocrWorker.terminate();
          }
          ocrWorker = await createWorker('eng');
          const ocrResult = await ocrWorker.recognize(canvas);
          ocrConfidence = ocrResult.data.confidence;
          pageTexts = (ocrResult.data.text || '').split(/\r?\n/).filter((l) => l.trim().length > 0);
        } catch {
          pageTexts = [];
        }
      }
    }

    pages.push({
      pageNumber: pageNum,
      width: rawViewport.width,
      height: rawViewport.height,
      textItemCount: textItems.length,
      usedOcr,
      ocrConfidence,
      detectedLabels: extractDetectedLabels(pageTexts),
      previewDataUrl,
      offsetX,
      offsetY,
    });
  }

  if (ocrWorker) {
    await ocrWorker.terminate();
  }

  onProgress?.({
    stage: 'done',
    currentPage: pageCount,
    totalPages: pageCount,
    message: 'PDF analysis complete.',
  });

  const allLabels = pages.flatMap((p) => p.detectedLabels).join(' ');
  const isIssuance3p =
    pageCount === 3 ||
    /Issuance of Birth Certificate|Non Availability Certificate/i.test(allLabels);
  const formType: FormType = isIssuance3p
    ? 'issuance-nac-3p'
    : pageCount >= 8
    ? 'delayed-birth-11p'
    : 'delayed-birth-7p';

  return {
    fileName,
    fileSizeBytes: bytes.byteLength,
    pageCount,
    formType,
    isExpectedSevenPageForm: pageCount === 7 || pageCount === 3 || pageCount === 11,
    hasAcroFormFields: acroFormFieldNames.length > 0,
    acroFormFieldNames,
    isScannedPdf: anyScanned,
    pages,
  };
}
