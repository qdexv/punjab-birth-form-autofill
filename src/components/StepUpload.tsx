import React, { useRef, useState } from 'react';
import { FileUp, ShieldCheck, ScanText, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import type { PdfAnalysisResult } from '../types/form';
import type { AnalyzeProgress } from '../utils/pdfAnalyzer';

interface StepUploadProps {
  analysis: PdfAnalysisResult | null;
  progress: AnalyzeProgress | null;
  error: string | null;
  onFileSelected: (file: File) => void;
  onContinue: () => void;
}

export const StepUpload: React.FC<StepUploadProps> = ({
  analysis,
  progress,
  error,
  onFileSelected,
  onContinue,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return;
    }
    onFileSelected(file);
  };

  const isProcessing = progress !== null && progress.stage !== 'done';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              1. Upload Original Punjab Birth Form PDF
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Supports the 7-page <strong>Delayed Registration of Birth (Form No. 1)</strong>, the 11-page{' '}
              <strong>Delayed Registration + Annexures (Dai / Nanke / DPH-361)</strong>, and the 3-page{' '}
              <strong>Issuance of Birth Certificate / Non-Availability Certificate</strong> PDF (digital or scanned).
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            100% Local Browser Processing — No Server Storage
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`mt-5 border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/60'
              : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <FileUp className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-800">
            Click to choose the 7-page Form No. 1 PDF, or drag and drop it here
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Your original PDF is never modified and never leaves your device.
          </p>
        </div>

        {isProcessing && progress && (
          <div className="mt-4 p-4 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-indigo-600 animate-spin shrink-0" />
            <div className="text-sm text-indigo-900">
              <div className="font-medium">{progress.message}</div>
              {progress.totalPages > 0 && (
                <div className="text-xs text-indigo-700 mt-0.5">
                  Page {progress.currentPage} of {progress.totalPages}
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        {analysis && !isProcessing && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">File</div>
                <div className="text-sm font-semibold text-slate-900 truncate" title={analysis.fileName}>
                  {analysis.fileName}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Pages Detected</div>
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  {analysis.pageCount} pages
                  {analysis.isExpectedSevenPageForm ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  )}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Document Mode</div>
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <ScanText className="w-4 h-4 text-indigo-600" />
                  {analysis.isScannedPdf ? 'Scanned (OCR Active)' : 'Digital Text Layer'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">AcroForm Fields</div>
                <div className="text-sm font-semibold text-slate-900">
                  {analysis.hasAcroFormFields ? `${analysis.acroFormFieldNames.length} found` : 'Flat Layout (Coordinate Mapped)'}
                </div>
              </div>
            </div>

            {!analysis.isExpectedSevenPageForm && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  Expected a 7-page Delayed Birth Registration or 3-page Issuance/NAC form, but this PDF has{' '}
                  <strong>{analysis.pageCount}</strong> page(s). Mapping will still apply to matching page numbers.
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 font-medium">
              Detected Form:{' '}
              {analysis.formType === 'issuance-nac-3p'
                ? 'Issuance of Birth Certificate / Non Availability Certificate (3-Page Form)'
                : analysis.formType === 'delayed-birth-11p'
                ? 'Delayed Registration of Birth + Dai/Nanke/DPH-361 Annexures (11-Page Form)'
                : 'Delayed Registration of Birth — Information Form No. 1 (7-Page Form)'}
            </div>

            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/70">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Extracted Sections & Bilingual Labels (English + ਪੰਜਾਬੀ)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {analysis.pages.map((p) => (
                  <div key={p.pageNumber} className="text-xs bg-white border border-slate-200 rounded p-2.5">
                    <div className="font-semibold text-slate-800 flex items-center justify-between">
                      <span>Page {p.pageNumber}</span>
                      <span className="text-[11px] font-normal text-slate-500">
                        {p.usedOcr
                          ? `OCR (${Math.round(p.ocrConfidence ?? 0)}% conf.)`
                          : `${p.textItemCount} text nodes`}
                      </span>
                    </div>
                    <div className="text-slate-600 mt-1">
                      {p.detectedLabels.length > 0
                        ? p.detectedLabels.join(' • ')
                        : 'Layout preserved for coordinate overlay'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onContinue}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm cursor-pointer"
              >
                Continue to Information Collection →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
