import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Trash2,
  Sparkles,
  UserCheck,
  ImagePlus,
  X,
} from 'lucide-react';
import type {
  BirthFormData,
  FieldValueSource,
  MappedPdfField,
  PdfAnalysisResult,
  UploadedPhotos,
} from '../types/form';
import { buildMappedPdfFields, validateMandatoryFields } from '../utils/formMapper';
import { buildIssuancePdfFields, validateIssuanceMandatoryFields } from '../utils/issuanceFormMapper';
import { generateFilledPdf } from '../utils/pdfFiller';
import { toPunjabi, convertToPunjabiOnline } from '../utils/punjabiTransliterator';

interface StepReviewAndDownloadProps {
  originalPdfBytes: ArrayBuffer;
  analysis: PdfAnalysisResult;
  formData: BirthFormData;
  punjabiOverrides: Record<string, string>;
  aiTranslatedFields: Record<string, string>;
  onOverrideField: (fieldId: string, newValue: string) => void;
  onBack: () => void;
  onClearSession: () => void;
  photos: UploadedPhotos;
  onPhotosChange: (photos: UploadedPhotos) => void;
}

const SOURCE_BADGE: Record<FieldValueSource, { label: string; cls: string }> = {
  user: { label: 'User Provided', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  'auto-mapped': { label: 'Auto-Mapped', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  'ai-transliterated': { label: 'Auto Punjabi', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  'ai-translated': { label: 'AI Translated', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  'user-edited': { label: 'User Edited', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export const StepReviewAndDownload: React.FC<StepReviewAndDownloadProps> = ({
  originalPdfBytes,
  analysis,
  formData,
  punjabiOverrides,
  aiTranslatedFields,
  onOverrideField,
  onBack,
  onClearSession,
  photos,
  onPhotosChange,
}) => {
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [fieldSearch, setFieldSearch] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [boldText, setBoldText] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadedOnce, setDownloadedOnce] = useState(false);

  // Merge user-edited English overrides, checkbox overrides, and online Punjabi conversions
  const [englishOverrides, setEnglishOverrides] = useState<Record<string, string>>({});
  const [checkboxOverrides, setCheckboxOverrides] = useState<Record<string, boolean>>({});
  const [onlinePunjabi, setOnlinePunjabi] = useState<Record<string, string>>({});
  const [isConvertingPunjabi, setIsConvertingPunjabi] = useState(false);

  const EN_TO_PA_PAIR: Record<string, string> = {
    p1_childName_en: 'p1_childName_pa',
    p2_childMother: 'p2_childMother_pa',
    p2_childFather: 'p2_childFather_pa',
    p2_grandFather: 'p2_grandFather_pa',
    p2_parentsAddrBirth_en: 'p2_parentsAddrBirth_pa',
    p2_parentsAddrPerm_en: 'p2_parentsAddrPerm_pa',
    p2_instAddr_en: 'p2_instAddr_pa',
    p3_homeAddr_en: 'p3_homeAddr_pa',
    p3_infName_en: 'p3_infName_pa',
    p3_infAddr_en: 'p3_infAddr_pa',
    i2_childName_en: 'i2_childName_pa',
    i2_father_en: 'i2_father_pa',
    i2_mother_en: 'i2_mother_pa',
    i2_grand_en: 'i2_grand_pa',
    i2_parentsBirth_en: 'i2_parentsBirth_pa',
    i2_parentsPerm_en: 'i2_parentsPerm_pa',
    i2_instName_en: 'i2_instName_pa',
    i2_birthAddr_en: 'i2_birthAddr_pa',
  };

  const mergedAiTranslated = useMemo(
    () => ({ ...onlinePunjabi, ...aiTranslatedFields }),
    [onlinePunjabi, aiTranslatedFields]
  );

  // Auto-upgrade Punjabi fields using the free `/api/punjabi` endpoint on load/edit
  useEffect(() => {
    let cancelled = false;
    const corrAddr = formData.correspondenceSameAsPermanent
      ? formData.applicantPermanentAddress
      : formData.applicantCorrespondenceAddress;

    const pairs: Array<{ id: string; text: string }> =
      analysis.formType === 'issuance-nac-3p'
        ? [
            { id: 'i1_appName_pa', text: formData.applicantName },
            { id: 'i1_appFather_pa', text: formData.applicantFatherName },
            { id: 'i1_appMother_pa', text: formData.applicantMotherName },
            { id: 'i1_appAddr_pa', text: corrAddr },
            { id: 'i2_childName_pa', text: englishOverrides['i2_childName_en'] ?? formData.childName },
            { id: 'i2_father_pa', text: englishOverrides['i2_father_en'] ?? formData.childFatherName },
            { id: 'i2_mother_pa', text: englishOverrides['i2_mother_en'] ?? formData.childMotherName },
            { id: 'i2_grand_pa', text: englishOverrides['i2_grand_en'] ?? formData.childGrandfatherName },
            { id: 'i2_parentsBirth_pa', text: englishOverrides['i2_parentsBirth_en'] ?? formData.parentsAddressAtBirth },
            {
              id: 'i2_parentsPerm_pa',
              text:
                englishOverrides['i2_parentsPerm_en'] ??
                (formData.parentsPermanentSameAsAtBirth
                  ? formData.parentsAddressAtBirth
                  : formData.parentsPermanentAddress),
            },
            { id: 'i2_instName_pa', text: englishOverrides['i2_instName_en'] ?? formData.institutionNameAndAddress },
            {
              id: 'i2_birthAddr_pa',
              text:
                englishOverrides['i2_birthAddr_en'] ??
                (formData.placeOfBirthType === 'Govt. hospital' ||
                formData.placeOfBirthType === 'Private Hospital'
                  ? formData.institutionNameAndAddress
                  : formData.homeOrOtherBirthAddress),
            },
          ]
        : [
            { id: 'p1_childName_pa', text: englishOverrides['p1_childName_en'] ?? formData.childName },
            { id: 'p2_childMother_pa', text: englishOverrides['p2_childMother'] ?? formData.childMotherName },
            { id: 'p2_childFather_pa', text: englishOverrides['p2_childFather'] ?? formData.childFatherName },
            { id: 'p2_grandFather_pa', text: englishOverrides['p2_grandFather'] ?? formData.childGrandfatherName },
            { id: 'p2_parentsAddrBirth_pa', text: englishOverrides['p2_parentsAddrBirth_en'] ?? formData.parentsAddressAtBirth },
            {
              id: 'p2_parentsAddrPerm_pa',
              text:
                englishOverrides['p2_parentsAddrPerm_en'] ??
                (formData.parentsPermanentSameAsAtBirth
                  ? formData.parentsAddressAtBirth
                  : formData.parentsPermanentAddress),
            },
            { id: 'p2_instAddr_pa', text: englishOverrides['p2_instAddr_en'] ?? formData.institutionNameAndAddress },
            { id: 'p3_homeAddr_pa', text: englishOverrides['p3_homeAddr_en'] ?? formData.homeOrOtherBirthAddress },
            {
              id: 'p3_infName_pa',
              text:
                englishOverrides['p3_infName_en'] ??
                (formData.informantSameAsApplicant ? formData.applicantName : formData.informantName),
            },
            {
              id: 'p3_infAddr_pa',
              text:
                englishOverrides['p3_infAddr_en'] ??
                (formData.informantSameAsApplicant ? corrAddr : formData.informantAddress),
            },
            ...(analysis.formType === 'delayed-birth-11p'
              ? [
                  { id: 'p8_childName', text: formData.childName },
                  { id: 'p8_mother', text: formData.childMotherName },
                  { id: 'p8_father', text: formData.childFatherName },
                  { id: 'p8_daiName', text: formData.selfDeclDaiName },
                  { id: 'p8_daiHusband', text: formData.daiHusbandName },
                  { id: 'p8_daiVillage', text: formData.daiVillage },
                  { id: 'p9_daiName', text: formData.selfDeclDaiName },
                  { id: 'p9_daiHusband', text: formData.daiHusbandName },
                  { id: 'p9_daiVillage', text: formData.daiVillage },
                  { id: 'p9_childName', text: formData.childName },
                  { id: 'p9_mother', text: formData.childMotherName },
                  { id: 'p9_father', text: formData.childFatherName },
                  { id: 'p9_parentsVillage', text: formData.selfDeclPaternalVillage || formData.applicantPermanentVillage },
                  { id: 'p10_declName', text: formData.nankeDeclarantName },
                  { id: 'p10_declParent', text: formData.nankeFatherOrHusbandName },
                  { id: 'p10_declAddr', text: formData.nankeAddress },
                  { id: 'p10_mother', text: formData.childMotherName },
                  { id: 'p10_father', text: formData.childFatherName },
                  { id: 'p10_paternalVillage', text: formData.selfDeclPaternalVillage },
                  { id: 'p10_childName', text: formData.childName },
                  { id: 'p10_maternalVillage', text: formData.selfDeclMaternalVillage },
                  { id: 'p10_childName2', text: formData.childName },
                  { id: 'p11_childName', text: formData.childName },
                  { id: 'p11_father', text: formData.childFatherName },
                  { id: 'p11_grandfather', text: formData.childGrandfatherName },
                  { id: 'p11_birthplace', text: formData.institutionNameAndAddress },
                  { id: 'p11_homeAddr', text: formData.homeOrOtherBirthAddress },
                  { id: 'p11_parentsBirth', text: formData.parentsAddressAtBirth },
                  { id: 'p11_fatherEdu', text: formData.fatherEducation },
                  { id: 'p11_motherEdu', text: formData.motherEducation },
                  { id: 'p11_fatherOcc', text: formData.fatherOccupation },
                  { id: 'p11_motherOcc', text: formData.motherOccupation },
                ]
              : []),
          ];

    const pending = pairs.filter(
      (p) => p.text.trim().length > 0 && punjabiOverrides[p.id] === undefined && !aiTranslatedFields[p.id]
    );
    if (pending.length === 0) return;

    setIsConvertingPunjabi(true);
    Promise.all(
      pending.map(async (p) => [p.id, await convertToPunjabiOnline(p.text, 'transliterate')] as const)
    )
      .then((results) => {
        if (cancelled) return;
        setOnlinePunjabi((prev) => {
          const next = { ...prev };
          for (const [id, val] of results) {
            next[id] = val;
          }
          return next;
        });
      })
      .finally(() => {
        if (!cancelled) setIsConvertingPunjabi(false);
      });

    return () => {
      cancelled = true;
    };
  }, [formData, englishOverrides, punjabiOverrides, aiTranslatedFields, analysis.formType]);

  const mappedFields: MappedPdfField[] = useMemo(() => {
    const base =
      analysis.formType === 'issuance-nac-3p'
        ? buildIssuancePdfFields(formData, punjabiOverrides, mergedAiTranslated)
        : buildMappedPdfFields(
            formData,
            punjabiOverrides,
            mergedAiTranslated,
            analysis.formType === 'delayed-birth-11p'
          );
    return base.map((f) => {
      if (f.kind === 'checkbox' && checkboxOverrides[f.id] !== undefined) {
        const checked = checkboxOverrides[f.id];
        return { ...f, checked, value: checked ? '✓' : '', source: 'user-edited' };
      }
      if (f.kind === 'text' && englishOverrides[f.id] !== undefined) {
        return { ...f, value: englishOverrides[f.id], source: 'user-edited' };
      }
      if (f.kind === 'punjabi' && punjabiOverrides[f.id] === undefined) {
        const pairedEnId = Object.keys(EN_TO_PA_PAIR).find((k) => EN_TO_PA_PAIR[k] === f.id);
        if (pairedEnId && englishOverrides[pairedEnId] !== undefined) {
          return {
            ...f,
            value: onlinePunjabi[f.id] || toPunjabi(englishOverrides[pairedEnId]),
            source: onlinePunjabi[f.id] ? 'ai-translated' : 'ai-transliterated',
          };
        }
      }
      return f;
    });
  }, [formData, punjabiOverrides, mergedAiTranslated, onlinePunjabi, englishOverrides, checkboxOverrides, analysis.formType]);

  const missingWarnings = useMemo(
    () =>
      analysis.formType === 'issuance-nac-3p'
        ? validateIssuanceMandatoryFields(formData)
        : validateMandatoryFields(formData),
    [formData, analysis.formType]
  );

  const pageFields = useMemo(
    () => mappedFields.filter((f) => f.page === selectedPage),
    [mappedFields, selectedPage]
  );

  const visibleEditorFields = useMemo(() => {
    const q = fieldSearch.trim().toLowerCase();
    if (!q) return pageFields;
    return mappedFields.filter(
      (f) =>
        f.label.toLowerCase().includes(q) ||
        f.value.toLowerCase().includes(q) ||
        `page ${f.page}`.includes(q)
    );
  }, [fieldSearch, pageFields, mappedFields]);

  const currentPageAnalysis = analysis.pages[selectedPage - 1];

  const handleDownload = async () => {
    setIsGenerating(true);
    setDownloadError(null);
    try {
      const filledBytes = await generateFilledPdf(originalPdfBytes, mappedFields, analysis, {
        boldText,
        photos,
      });
      const blob = new Blob([filledBytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const baseName = analysis.fileName.replace(/\.pdf$/i, '');
      a.download = `${baseName}-FILLED.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setDownloadedOnce(true);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Failed to generate filled PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Missing Mandatory Fields Warning */}
      {missingWarnings.length > 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-amber-900">
                {missingWarnings.length} Mandatory Field(s) Missing
              </h3>
              <p className="text-xs text-amber-800">
                Missing values are left blank (never fabricated). You can go back to fill them or edit inline below:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {missingWarnings.slice(0, 12).map((w) => (
                  <span
                    key={w.id}
                    className="text-[11px] bg-white border border-amber-300 text-amber-900 px-2 py-0.5 rounded"
                  >
                    Page {w.page}: {w.label}
                  </span>
                ))}
                {missingWarnings.length > 12 && (
                  <span className="text-[11px] text-amber-800 font-medium">
                    +{missingWarnings.length - 12} more
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-2.5 text-sm text-emerald-900">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>All mandatory fields are populated. Review the mapped preview below before downloading.</span>
        </div>
      )}

      {/* Split View: Field Editor (Left) + Visual Page Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Editable Mapped Fields */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col max-h-[760px]">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3 flex-wrap">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                Review & Edit Mapped Values — Page {selectedPage}
                {isConvertingPunjabi && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-normal text-indigo-600">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Converting Punjabi...
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500">
                Edit any English or Punjabi (ਪੰਜਾਬੀ) field below. Changes update the live preview immediately.
              </p>
            </div>
          </div>

          {/* Page Selector Pills */}
          <div className="flex flex-wrap gap-1.5 mb-2">
            {Array.from({ length: analysis.pageCount }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setSelectedPage(p)}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedPage === p
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Page {p}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={fieldSearch}
            onChange={(e) => setFieldSearch(e.target.value)}
            placeholder="Search any English or ਪੰਜਾਬੀ field across all pages to edit..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 mb-3 focus:bg-white focus:border-indigo-500 focus:outline-none"
          />

          <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
            {visibleEditorFields.map((field) => {
              const badge = SOURCE_BADGE[field.source];
              return (
                <div
                  key={field.id}
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-800">{field.label}</span>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${badge.cls}`}>
                      {field.source === 'ai-transliterated' || field.source === 'ai-translated' ? (
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          {badge.label}
                        </span>
                      ) : (
                        badge.label
                      )}
                    </span>
                  </div>

                  {field.kind === 'checkbox' ? (
                    <label className="text-xs text-slate-700 inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(field.checked)}
                        onChange={(e) =>
                          setCheckboxOverrides((prev) => ({
                            ...prev,
                            [field.id]: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span>{field.checked ? 'Checked (Ticked)' : 'Unchecked — click to tick'}</span>
                    </label>
                  ) : (
                    <div className="space-y-1">
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => {
                          if (field.kind === 'punjabi') {
                            onOverrideField(field.id, e.target.value);
                          } else {
                            setEnglishOverrides((prev) => ({ ...prev, [field.id]: e.target.value }));
                          }
                        }}
                        placeholder={field.mandatory ? 'Missing — enter value' : 'Empty'}
                        className={`w-full rounded border px-2.5 py-1.5 text-xs bg-white text-slate-900 ${
                          field.kind === 'punjabi' ? 'font-punjabi' : ''
                        } ${
                          field.mandatory && !field.value.trim()
                            ? 'border-amber-400 bg-amber-50/40'
                            : 'border-slate-300'
                        }`}
                      />
                      {field.kind === 'punjabi' && /[A-Za-z]/.test(field.value) && (
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-amber-700">
                            English text detected in Punjabi field
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              const converted = await convertToPunjabiOnline(field.value, 'transliterate');
                              onOverrideField(field.id, converted);
                            }}
                            className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer"
                          >
                            Convert to ਪੰਜਾਬੀ
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Visual Page Preview with Live Overlay */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Eye className="w-4 h-4 text-indigo-600" />
              Live Layout Preview — Page {selectedPage} of {analysis.pageCount}
            </div>
            <span className="text-[11px] text-slate-500">
              Signatures, photos & stamps left blank
            </span>
          </div>

          {currentPageAnalysis ? (
            <div className="relative w-full border border-slate-300 rounded-lg overflow-hidden bg-white">
              <img
                src={currentPageAnalysis.previewDataUrl}
                alt={`Page ${selectedPage} preview`}
                className="w-full h-auto block select-none"
              />
              {/* Live positioned overlay */}
              <div className="absolute inset-0 pointer-events-none">
                {pageFields.map((field) => {
                  const left = `${(field.box.x + currentPageAnalysis.offsetX) * 100}%`;
                  const top = `${(field.box.y + currentPageAnalysis.offsetY) * 100}%`;
                  const width = `${field.box.width * 100}%`;
                  const height = `${field.box.height * 100}%`;

                  if (field.kind === 'checkbox') {
                    if (!field.checked) return null;
                    return (
                      <div
                        key={field.id}
                        style={{ left, top, width, height }}
                        className="absolute flex items-center justify-center text-indigo-700 font-bold text-xs leading-none"
                      >
                        ✓
                      </div>
                    );
                  }

                  if (!field.value.trim()) return null;

                  return (
                    <div
                      key={field.id}
                      style={{ left, top, width, height }}
                      className={`absolute text-[8px] sm:text-[8.5px] leading-none text-indigo-950 font-medium bg-indigo-50/35 px-0.5 overflow-hidden ${
                        field.kind === 'punjabi' ? 'font-punjabi' : ''
                      }`}
                    >
                      {field.value}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">No page preview available.</div>
          )}
        </div>
      </div>

      {/* Optional Photos & Bold Font Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="text-xs font-semibold text-slate-800 flex items-center gap-2">
            <ImagePlus className="w-4 h-4 text-indigo-600" />
            Optional Photos &amp; Font Style (kept local in browser)
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={boldText}
              onChange={(e) => setBoldText(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Bold Text in PDF (English &amp; ਪੰਜਾਬੀ)
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {(
            [
              ['applicantPhotoDataUrl', 'Applicant Photo (Pages 1, 5, 6)'],
              ['beneficiaryPhotoDataUrl', 'Beneficiary / Child Photo (Pages 1, 5)'],
              ...(analysis.formType === 'delayed-birth-11p'
                ? ([['daiPhotoDataUrl', 'Dai Photo (Page 9)']] as const)
                : []),
            ] as Array<[keyof UploadedPhotos, string]>
          ).map(([key, label]) => {
            const val = photos[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {val && (
                    <img
                      src={val}
                      alt={label}
                      className="w-8 h-10 object-cover rounded border border-slate-300 shrink-0"
                    />
                  )}
                  <div className="truncate">
                    <div className="font-medium text-slate-800 truncate">{label}</div>
                    <label className="text-[11px] text-indigo-600 hover:underline cursor-pointer">
                      {val ? 'Change photo' : 'Upload JPG / PNG'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              onPhotosChange({ ...photos, [key]: reader.result });
                            }
                          };
                          reader.readAsDataURL(f);
                        }}
                      />
                    </label>
                  </div>
                </div>
                {val && (
                  <button
                    type="button"
                    onClick={() => onPhotosChange({ ...photos, [key]: undefined })}
                    className="p-1 text-slate-500 hover:text-red-600 cursor-pointer"
                    title="Remove photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Confirmation & Download Footer */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-indigo-600"
          />
          <span>
            I have reviewed all English and Punjabi entries above. I understand this tool does{' '}
            <strong>not</strong> submit the application, and that applicant/beneficiary photographs,
            signatures, thumb impressions, witness signatures, and official stamps must be completed
            after printing.
          </span>
        </label>

        {downloadError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {downloadError}
          </div>
        )}

        {downloadedOnce && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              Completed {analysis.pageCount}-page PDF downloaded. Click "Clear Temporary Data" to wipe all personal details from browser memory.
            </span>
            <button
              type="button"
              onClick={onClearSession}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 font-medium hover:bg-emerald-100 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Temporary Data
            </button>
          </div>
        )}

        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
          >
            ← Back to Form
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClearSession}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-sm font-medium cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Data
            </button>
            <button
              type="button"
              disabled={!confirmed || isGenerating}
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium shadow-sm cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating {analysis.pageCount}-Page PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Download Completed {analysis.pageCount}-Page PDF
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
