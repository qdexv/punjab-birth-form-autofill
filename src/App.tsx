import { useState } from 'react';
import { FileCheck2, Shield } from 'lucide-react';
import { StepFormWizard } from './components/StepFormWizard';
import { StepReviewAndDownload } from './components/StepReviewAndDownload';
import { StepUpload } from './components/StepUpload';
import type { BirthFormData, PdfAnalysisResult, UploadedPhotos } from './types/form';
import { createInitialFormData } from './utils/formMapper';
import { analyzePdfFile, type AnalyzeProgress } from './utils/pdfAnalyzer';

type WizardStep = 1 | 2 | 3;

export function App() {
  const [step, setStep] = useState<WizardStep>(1);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [analysis, setAnalysis] = useState<PdfAnalysisResult | null>(null);
  const [progress, setProgress] = useState<AnalyzeProgress | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [formData, setFormData] = useState<BirthFormData>(() => createInitialFormData());
  const [punjabiOverrides, setPunjabiOverrides] = useState<Record<string, string>>({});
  const [aiTranslatedFields, setAiTranslatedFields] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<UploadedPhotos>({});

  const handleFileSelected = async (file: File) => {
    setUploadError(null);
    setAnalysis(null);
    try {
      const buffer = await file.arrayBuffer();
      setPdfBytes(buffer);
      const result = await analyzePdfFile(buffer, file.name, setProgress);
      setAnalysis(result);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to read PDF. Please upload a valid PDF file.'
      );
      setProgress(null);
    }
  };

  const handleClearSession = () => {
    setPdfBytes(null);
    setAnalysis(null);
    setProgress(null);
    setUploadError(null);
    setFormData(createInitialFormData());
    setPunjabiOverrides({});
    setAiTranslatedFields({});
    setPhotos({});
    setStep(1);
  };

  const steps: Array<{ num: WizardStep; title: string }> = [
    { num: 1, title: 'Upload & Read PDF' },
    { num: 2, title: 'Enter Family Details' },
    { num: 3, title: 'Review & Download' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                Punjab Delayed Birth Registration — Form No. 1 Auto-Fill
              </h1>
              <p className="text-xs text-slate-500">
                Department of Health & Family Welfare • Bilingual English & ਪੰਜਾਬੀ Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Shield className="w-4 h-4 text-emerald-600" />
            <span>In-Browser Only • Zero Server Storage</span>
          </div>
        </div>

        {/* Stepper */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2">
          {steps.map((s) => {
            const canClick =
              s.num === 1 || (s.num >= 2 && analysis !== null && pdfBytes !== null);
            return (
              <button
                key={s.num}
                type="button"
                disabled={!canClick}
                onClick={() => canClick && setStep(s.num)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  step === s.num
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : canClick
                    ? 'text-slate-600 hover:bg-slate-100 cursor-pointer'
                    : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    step === s.num
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {s.num}
                </span>
                {s.title}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {step === 1 && (
          <StepUpload
            analysis={analysis}
            progress={progress}
            error={uploadError}
            onFileSelected={handleFileSelected}
            onContinue={() => setStep(2)}
          />
        )}

        {step === 2 && analysis && (
          <StepFormWizard
            formType={analysis.formType}
            data={formData}
            onChange={setFormData}
            aiTranslatedFields={aiTranslatedFields}
            onAiTranslated={(fieldId, text) =>
              setAiTranslatedFields((prev) => ({ ...prev, [fieldId]: text }))
            }
            onBack={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        )}

        {step === 3 && pdfBytes && analysis && (
          <StepReviewAndDownload
            originalPdfBytes={pdfBytes}
            analysis={analysis}
            formData={formData}
            punjabiOverrides={punjabiOverrides}
            aiTranslatedFields={aiTranslatedFields}
            onOverrideField={(fieldId, newValue) =>
              setPunjabiOverrides((prev) => ({ ...prev, [fieldId]: newValue }))
            }
            onBack={() => setStep(2)}
            onClearSession={handleClearSession}
            photos={photos}
            onPhotosChange={setPhotos}
          />
        )}
      </main>
    </div>
  );
}

export default App;
