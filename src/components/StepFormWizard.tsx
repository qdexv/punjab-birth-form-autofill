import React, { useState } from 'react';
import {
  User,
  Baby,
  MapPin,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type {
  BirthFormData,
  FormType,
  Gender,
  MaritalStatus,
  PlaceOfBirthType,
  RegionType,
  RelationType,
  Religion,
  WitnessInfo,
} from '../types/form';
import {
  calculateAgeYears,
  isRegistrationAfterOneYear,
  shouldShowSpouse,
} from '../utils/formMapper';
import { translateWithGemini, toPunjabi } from '../utils/punjabiTransliterator';

interface StepFormWizardProps {
  formType: FormType;
  data: BirthFormData;
  onChange: (updated: BirthFormData) => void;
  aiTranslatedFields: Record<string, string>;
  onAiTranslated: (fieldId: string, punjabiText: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

type SectionTab = 'applicant' | 'child' | 'birthplace' | 'additional';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';
const labelCls = 'block text-xs font-medium text-slate-700 mb-1';

export const StepFormWizard: React.FC<StepFormWizardProps> = ({
  formType,
  data,
  onChange,
  aiTranslatedFields,
  onAiTranslated,
  onBack,
  onContinue,
}) => {
  const [activeTab, setActiveTab] = useState<SectionTab>('applicant');
  const [geminiKey, setGeminiKey] = useState('');
  const [translatingKey, setTranslatingKey] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const update = <K extends keyof BirthFormData>(key: K, value: BirthFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const afterOneYear = isRegistrationAfterOneYear(data.childDob, data.declarationDate);

  const handleAiTranslate = async (fieldId: string, englishText: string, contextLabel: string) => {
    if (!geminiKey.trim() || !englishText.trim()) return;
    setAiError(null);
    setTranslatingKey(fieldId);
    try {
      const translated = await translateWithGemini(englishText, contextLabel, geminiKey);
      onAiTranslated(fieldId, translated);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI translation failed');
    } finally {
      setTranslatingKey(null);
    }
  };

  const tabs: Array<{ id: SectionTab; label: string; icon: React.ReactNode }> = [
    { id: 'applicant', label: '1. Applicant Details', icon: <User className="w-4 h-4" /> },
    { id: 'child', label: '2. Beneficiary / Child', icon: <Baby className="w-4 h-4" /> },
    { id: 'birthplace', label: '3. Birthplace Details', icon: <MapPin className="w-4 h-4" /> },
    { id: 'additional', label: '4. NAC, Witnesses & Declaration', icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-sm flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Optional In-Memory AI Translation Bar */}
      <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-indigo-900">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>
            <strong>Offline Punjabi Transliteration</strong> is active automatically. Optionally paste a temporary
            Gemini API key (memory-only, never saved) for AI natural-language Punjabi translation.
          </span>
        </div>
        <input
          type="password"
          value={geminiKey}
          onChange={(e) => setGeminiKey(e.target.value)}
          placeholder="Optional Gemini API Key (memory only)"
          className="w-full sm:w-64 rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
        />
      </div>

      {aiError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {aiError}
        </div>
      )}

      {/* TAB 1: APPLICANT DETAILS */}
      {activeTab === 'applicant' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Part 1 — Personal Details of Applicant (Page 1)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>1. Full Name *</label>
              <input
                className={inputCls}
                value={data.applicantName}
                onChange={(e) => update('applicantName', e.target.value)}
                placeholder="e.g. Gurpreet Singh"
              />
            </div>
            <div>
              <label className={labelCls}>2. Father's Name *</label>
              <input
                className={inputCls}
                value={data.applicantFatherName}
                onChange={(e) => update('applicantFatherName', e.target.value)}
                placeholder="e.g. Harjinder Singh"
              />
            </div>
            <div>
              <label className={labelCls}>3. Mother's Name *</label>
              <input
                className={inputCls}
                value={data.applicantMotherName}
                onChange={(e) => update('applicantMotherName', e.target.value)}
                placeholder="e.g. Sukhwinder Kaur"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>4. Date of Birth *</label>
              <input
                type="date"
                className={inputCls}
                value={data.applicantDob}
                onChange={(e) => {
                  const dob = e.target.value;
                  const autoAge = calculateAgeYears(dob, data.declarationDate);
                  onChange({ ...data, applicantDob: dob, applicantAge: autoAge || data.applicantAge });
                }}
              />
            </div>
            <div>
              <label className={labelCls}>4. Age (auto-calculated)</label>
              <input
                className={inputCls}
                value={data.applicantAge}
                onChange={(e) => update('applicantAge', e.target.value)}
                placeholder="Years"
              />
            </div>
            <div>
              <label className={labelCls}>5. Gender *</label>
              <select
                className={inputCls}
                value={data.applicantGender}
                onChange={(e) => update('applicantGender', e.target.value as Gender)}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Transgender">Transgender</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>6. Marital Status *</label>
              <select
                className={inputCls}
                value={data.applicantMaritalStatus}
                onChange={(e) => update('applicantMaritalStatus', e.target.value as MaritalStatus)}
              >
                <option value="">Select</option>
                <option value="Married">Married</option>
                <option value="Unmarried">Unmarried</option>
                <option value="Divorced">Divorced</option>
                <option value="Separated">Separated</option>
                <option value="Widowed">Widowed</option>
              </select>
            </div>
          </div>

          {shouldShowSpouse(data.applicantMaritalStatus) && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <label className={labelCls}>
                7. Spouse Name * (Required for {data.applicantMaritalStatus})
              </label>
              <input
                className={inputCls}
                value={data.applicantSpouseName}
                onChange={(e) => update('applicantSpouseName', e.target.value)}
                placeholder="Enter spouse's full name"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>8. Mobile Number *</label>
              <input
                className={inputCls}
                value={data.applicantMobile}
                onChange={(e) => update('applicantMobile', e.target.value)}
                placeholder="10-digit mobile number"
              />
            </div>
            <div>
              <label className={labelCls}>8. Email ID</label>
              <input
                type="email"
                className={inputCls}
                value={data.applicantEmail}
                onChange={(e) => update('applicantEmail', e.target.value)}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className={labelCls}>9. Region *</label>
              <select
                className={inputCls}
                value={data.applicantRegion}
                onChange={(e) => update('applicantRegion', e.target.value as RegionType)}
              >
                <option value="">Select</option>
                <option value="Rural">Rural</option>
                <option value="Urban">Urban</option>
              </select>
            </div>
          </div>

          {/* Permanent Address */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h4 className="text-sm font-semibold text-slate-800">Permanent Address (10–15)</h4>
            <div>
              <label className={labelCls}>10. Permanent Address *</label>
              <input
                className={inputCls}
                value={data.applicantPermanentAddress}
                onChange={(e) => update('applicantPermanentAddress', e.target.value)}
                placeholder="House No, Street, Locality / VPO"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className={labelCls}>11. PIN Code *</label>
                <input
                  className={inputCls}
                  value={data.applicantPermanentPin}
                  onChange={(e) => update('applicantPermanentPin', e.target.value)}
                  placeholder="141001"
                />
              </div>
              <div>
                <label className={labelCls}>12. Tehsil / Sub-district *</label>
                <input
                  className={inputCls}
                  value={data.applicantPermanentTehsil}
                  onChange={(e) => update('applicantPermanentTehsil', e.target.value)}
                  placeholder="e.g. Ludhiana East"
                />
              </div>
              <div>
                <label className={labelCls}>13. District *</label>
                <input
                  className={inputCls}
                  value={data.applicantPermanentDistrict}
                  onChange={(e) => update('applicantPermanentDistrict', e.target.value)}
                  placeholder="e.g. Ludhiana"
                />
              </div>
              <div>
                <label className={labelCls}>14. State *</label>
                <input
                  className={inputCls}
                  value={data.applicantPermanentState}
                  onChange={(e) => update('applicantPermanentState', e.target.value)}
                />
              </div>
            </div>
            {data.applicantRegion === 'Rural' && (
              <div>
                <label className={labelCls}>15. Village (Rural Region) *</label>
                <input
                  className={inputCls}
                  value={data.applicantPermanentVillage}
                  onChange={(e) => update('applicantPermanentVillage', e.target.value)}
                  placeholder="Village name"
                />
              </div>
            )}
          </div>

          {/* Correspondence Address */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-sm font-semibold text-slate-800">Correspondence Address (16–21)</h4>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.correspondenceSameAsPermanent}
                  onChange={(e) => update('correspondenceSameAsPermanent', e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Correspondence address same as permanent address
              </label>
            </div>

            {!data.correspondenceSameAsPermanent ? (
              <>
                <div>
                  <label className={labelCls}>16. Correspondence Address *</label>
                  <input
                    className={inputCls}
                    value={data.applicantCorrespondenceAddress}
                    onChange={(e) => update('applicantCorrespondenceAddress', e.target.value)}
                    placeholder="Present / correspondence address"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className={labelCls}>17. PIN Code *</label>
                    <input
                      className={inputCls}
                      value={data.applicantCorrespondencePin}
                      onChange={(e) => update('applicantCorrespondencePin', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>18. Sub-district / Tehsil *</label>
                    <input
                      className={inputCls}
                      value={data.applicantCorrespondenceTehsil}
                      onChange={(e) => update('applicantCorrespondenceTehsil', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>19. District *</label>
                    <input
                      className={inputCls}
                      value={data.applicantCorrespondenceDistrict}
                      onChange={(e) => update('applicantCorrespondenceDistrict', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>20. State *</label>
                    <input
                      className={inputCls}
                      value={data.applicantCorrespondenceState}
                      onChange={(e) => update('applicantCorrespondenceState', e.target.value)}
                    />
                  </div>
                </div>
                {data.applicantRegion === 'Rural' && (
                  <div>
                    <label className={labelCls}>21. Village (Rural Region) *</label>
                    <input
                      className={inputCls}
                      value={data.applicantCorrespondenceVillage}
                      onChange={(e) => update('applicantCorrespondenceVillage', e.target.value)}
                    />
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                Auto-copied from Permanent Address (fields 16–21 will be populated automatically).
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BENEFICIARY / CHILD DETAILS */}
      {activeTab === 'child' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Part 2 — Beneficiary / Child Details (Pages 1–2)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>22. Applicant's Relation with Beneficiary *</label>
              <select
                className={inputCls}
                value={data.relationWithBeneficiary}
                onChange={(e) => update('relationWithBeneficiary', e.target.value as RelationType)}
              >
                <option value="">Select</option>
                <option value="Self">Self (ਖੁਦ)</option>
                <option value="Others">Others (Specify relation)</option>
              </select>
            </div>
            {data.relationWithBeneficiary === 'Others' && (
              <div>
                <label className={labelCls}>Specify Relation *</label>
                <input
                  className={inputCls}
                  value={data.relationOtherText}
                  onChange={(e) => update('relationOtherText', e.target.value)}
                  placeholder="e.g. Father, Mother, Guardian"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>23. Child's Full Name *</label>
              <input
                className={inputCls}
                value={data.childName}
                onChange={(e) => update('childName', e.target.value)}
                placeholder="e.g. Manpreet Kaur"
              />
              {data.childName.trim() && (
                <p className="text-[11px] text-indigo-700 mt-1 font-punjabi">
                  ਪੰਜਾਬੀ: {toPunjabi(data.childName)}
                </p>
              )}
            </div>
            <div>
              <label className={labelCls}>24. Child's Mother's Name *</label>
              <input
                className={inputCls}
                value={data.childMotherName}
                onChange={(e) => update('childMotherName', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>25. Child's Father's Name *</label>
              <input
                className={inputCls}
                value={data.childFatherName}
                onChange={(e) => update('childFatherName', e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>26. Grandfather's Name *</label>
              <input
                className={inputCls}
                value={data.childGrandfatherName}
                onChange={(e) => update('childGrandfatherName', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>27. Gender *</label>
              <select
                className={inputCls}
                value={data.childGender}
                onChange={(e) => update('childGender', e.target.value as Gender)}
              >
                <option value="">Select</option>
                <option value="Male">Male / ਪੁਰਸ਼</option>
                <option value="Female">Female / ਔਰਤ</option>
                <option value="Transgender">Transgender / ਟਰਾਂਸਜੈਂਡਰ</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>28. Father's Religion *</label>
              <select
                className={inputCls}
                value={data.fatherReligion}
                onChange={(e) => update('fatherReligion', e.target.value as Religion)}
              >
                <option value="">Select</option>
                <option value="Sikh">Sikh</option>
                <option value="Hindu">Hindu</option>
                <option value="Muslim">Muslim</option>
                <option value="Christian">Christian</option>
                <option value="Others">Others</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>31. Beneficiary Marital Status *</label>
              <select
                className={inputCls}
                value={data.childMaritalStatus}
                onChange={(e) => update('childMaritalStatus', e.target.value as MaritalStatus)}
              >
                <option value="">Select</option>
                <option value="Unmarried">Unmarried</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widow / Widowed</option>
                <option value="Separated">Separated</option>
              </select>
            </div>
          </div>

          {((formType === 'issuance-nac-3p' && shouldShowSpouse(data.childMaritalStatus)) ||
            (formType === 'delayed-birth-7p' &&
              (data.childMaritalStatus === 'Married' || data.childMaritalStatus === 'Widowed'))) && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>32/33. Beneficiary Spouse Name</label>
                <input
                  className={inputCls}
                  value={data.childSpouseName}
                  onChange={(e) => update('childSpouseName', e.target.value)}
                />
              </div>
              {formType === 'issuance-nac-3p' && (
                <div>
                  <label className={labelCls}>34. Spouse's Current Address *</label>
                  <input
                    className={inputCls}
                    value={data.childSpouseAddress}
                    onChange={(e) => update('childSpouseAddress', e.target.value)}
                    placeholder="Spouse's current address"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 mb-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.childDobUnknown}
                  onChange={(e) => update('childDobUnknown', e.target.checked)}
                />
                DOB is unknown
              </label>
              {!data.childDobUnknown ? (
                <>
                  <label className={labelCls}>29. Date of Birth *</label>
                  <input
                    type="date"
                    className={inputCls}
                    value={data.childDob}
                    onChange={(e) => update('childDob', e.target.value)}
                  />
                </>
              ) : (
                <>
                  <label className={labelCls}>30. Age (if DOB unknown) *</label>
                  <input
                    className={inputCls}
                    value={data.childAgeIfUnknown}
                    onChange={(e) => update('childAgeIfUnknown', e.target.value)}
                    placeholder="e.g. 12 years"
                  />
                </>
              )}
            </div>
            <div>
              <label className={labelCls}>33. Mother's Age at Childbirth *</label>
              <input
                className={inputCls}
                value={data.motherAgeAtBirth}
                onChange={(e) => update('motherAgeAtBirth', e.target.value)}
                placeholder="e.g. 24"
              />
            </div>
            <div>
              <label className={labelCls}>34. Order No. of Birth *</label>
              <input
                className={inputCls}
                value={data.birthOrder}
                onChange={(e) => update('birthOrder', e.target.value)}
                placeholder="e.g. 1st / 1"
              />
            </div>
          </div>

          {formType === 'issuance-nac-3p' && (
            <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-200 space-y-3">
              <div className="text-xs font-semibold text-indigo-900">
                37. Is Birth Certificate Available? (Existing Registration Details)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Certificate Available? *</label>
                  <select
                    className={inputCls}
                    value={data.isBirthCertAvailable}
                    onChange={(e) =>
                      update('isBirthCertAvailable', e.target.value as BirthFormData['isBirthCertAvailable'])
                    }
                  >
                    <option value="">Select</option>
                    <option value="Yes">Yes (Have Reg. No.)</option>
                    <option value="No">No (Search / NAC)</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>35.a Birth Registration No.</label>
                  <input
                    className={inputCls}
                    value={data.prevBirthRegNo}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange({
                        ...data,
                        prevBirthRegNo: val,
                        isBirthCertAvailable:
                          val.trim() && data.isBirthCertAvailable === '' ? 'Yes' : data.isBirthCertAvailable,
                      });
                    }}
                    placeholder="e.g. B-2020-12345"
                  />
                </div>
                <div>
                  <label className={labelCls}>35.b Date of Registration</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={data.prevBirthRegDate}
                    onChange={(e) => update('prevBirthRegDate', e.target.value)}
                    placeholder="DD/MM/YYYY"
                  />
                </div>
                <div>
                  <label className={labelCls}>35.c No. of Copies</label>
                  <input
                    className={inputCls}
                    value={data.copiesRequired}
                    onChange={(e) => update('copiesRequired', e.target.value)}
                    placeholder="e.g. 2"
                  />
                </div>
              </div>
            </div>
          )}

          {afterOneYear && (
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>After 1 Year Registration Detected:</strong> Because the birth date is more than 1 year ago,
              Self-Declaration (Pages 6–7) and 3-year NAC search requirements apply. Those sections are now enabled in Tab 4.
            </div>
          )}

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className={labelCls}>35. Parents' Address at Time of Birth *</label>
              <input
                className={inputCls}
                value={data.parentsAddressAtBirth}
                onChange={(e) => update('parentsAddressAtBirth', e.target.value)}
                placeholder="Full address at time of birth"
              />
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className={labelCls}>36. Parents' Permanent Address *</label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.parentsPermanentSameAsAtBirth}
                  onChange={(e) => update('parentsPermanentSameAsAtBirth', e.target.checked)}
                />
                Same as address at time of birth
              </label>
            </div>
            {!data.parentsPermanentSameAsAtBirth && (
              <input
                className={inputCls}
                value={data.parentsPermanentAddress}
                onChange={(e) => update('parentsPermanentAddress', e.target.value)}
                placeholder="Parents' permanent address"
              />
            )}

            <div>
              <div className="flex items-center justify-between">
                <label className={labelCls}>37. Reason for Delayed Registration *</label>
                {geminiKey.trim() && data.reasonForDelayedRegistration.trim() && (
                  <button
                    type="button"
                    disabled={translatingKey === 'p2_lateReason'}
                    onClick={() =>
                      handleAiTranslate(
                        'p2_lateReason',
                        data.reasonForDelayedRegistration,
                        'Reason for delayed birth registration'
                      )
                    }
                    className="text-xs text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {translatingKey === 'p2_lateReason' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    AI Translate
                  </button>
                )}
              </div>
              <input
                className={inputCls}
                value={data.reasonForDelayedRegistration}
                onChange={(e) => update('reasonForDelayedRegistration', e.target.value)}
                placeholder="e.g. Unawareness of registration process / Domestic reasons"
              />
              {aiTranslatedFields['p2_lateReason'] && (
                <p className="text-xs text-indigo-700 mt-1 font-punjabi">
                  AI Punjabi: {aiTranslatedFields['p2_lateReason']}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BIRTHPLACE DETAILS */}
      {activeTab === 'birthplace' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            38. Birthplace Details (Pages 2–3)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>38(a). Registration Region *</label>
              <select
                className={inputCls}
                value={data.registrationRegion}
                onChange={(e) => update('registrationRegion', e.target.value as RegionType)}
              >
                <option value="">Select</option>
                <option value="Rural">Rural</option>
                <option value="Urban">Urban</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>38(b). Registration District *</label>
              <input
                className={inputCls}
                value={data.registrationDistrict}
                onChange={(e) => update('registrationDistrict', e.target.value)}
                placeholder="e.g. Ludhiana"
              />
            </div>
            <div>
              <label className={labelCls}>38(c). Registration Tehsil *</label>
              <input
                className={inputCls}
                value={data.registrationTehsil}
                onChange={(e) => update('registrationTehsil', e.target.value)}
                placeholder="e.g. Jagraon"
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>38(e). Place of Birth *</label>
            <select
              className={inputCls}
              value={data.placeOfBirthType}
              onChange={(e) => update('placeOfBirthType', e.target.value as PlaceOfBirthType)}
            >
              <option value="">Select</option>
              <option value="Govt. hospital">Government Hospital</option>
              <option value="Private Hospital">Private Hospital</option>
              <option value="Home">Home</option>
              <option value="Others">Others</option>
            </select>
          </div>

          {(data.placeOfBirthType === 'Govt. hospital' || data.placeOfBirthType === 'Private Hospital') && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <label className={labelCls}>38(f). Hospital / Institution Name & Address *</label>
              <textarea
                rows={2}
                className={inputCls}
                value={data.institutionNameAndAddress}
                onChange={(e) => update('institutionNameAndAddress', e.target.value)}
                placeholder="e.g. Civil Hospital, Ludhiana, Punjab"
              />
            </div>
          )}

          {(data.placeOfBirthType === 'Home' || data.placeOfBirthType === 'Others') && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <label className={labelCls}>38(g)/40(b). Home / Other Place of Birth Address *</label>
              <textarea
                rows={2}
                className={inputCls}
                value={data.homeOrOtherBirthAddress}
                onChange={(e) => update('homeOrOtherBirthAddress', e.target.value)}
                placeholder="Full address where birth took place"
              />
            </div>
          )}

          {formType === 'issuance-nac-3p' && data.registrationRegion === 'Rural' && (
            <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-200 space-y-3">
              <div className="text-xs font-semibold text-indigo-900">
                43. Rural Birth Details (fill the one matching Date of Birth)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>(a) Before 31.12.2003 — Police Station</label>
                  <input
                    className={inputCls}
                    value={data.ruralPoliceStation}
                    onChange={(e) => update('ruralPoliceStation', e.target.value)}
                    placeholder="Police Station name"
                  />
                </div>
                <div>
                  <label className={labelCls}>(b) 01.01.2004 to 30.09.2010 — Revenue Block</label>
                  <input
                    className={inputCls}
                    value={data.ruralRevenueBlock}
                    onChange={(e) => update('ruralRevenueBlock', e.target.value)}
                    placeholder="Revenue Block name"
                  />
                </div>
                <div>
                  <label className={labelCls}>(c) After 01.10.2010 — PHC / CHC Name</label>
                  <input
                    className={inputCls}
                    value={data.ruralPhcChcName}
                    onChange={(e) => update('ruralPhcChcName', e.target.value)}
                    placeholder="PHC or CHC name"
                  />
                </div>
              </div>
            </div>
          )}

          {formType === 'issuance-nac-3p' && data.registrationRegion === 'Urban' && (
            <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-200">
              <label className={labelCls}>
                44. Municipal Corporation / Council / Nagar Panchayat (Urban) *
              </label>
              <input
                className={inputCls}
                value={data.urbanMunicipalBody}
                onChange={(e) => update('urbanMunicipalBody', e.target.value)}
                placeholder="e.g. Municipal Corporation Faridkot"
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ADDITIONAL, NAC, WITNESSES & DECLARATION */}
      {activeTab === 'additional' && formType === 'issuance-nac-3p' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
            37 & 45. Birth Certificate Availability, NAC Search & Declaration (Pages 2–3)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>37. Is Birth Certificate Available? *</label>
              <select
                className={inputCls}
                value={data.isBirthCertAvailable}
                onChange={(e) =>
                  update('isBirthCertAvailable', e.target.value as BirthFormData['isBirthCertAvailable'])
                }
              >
                <option value="">Select</option>
                <option value="Yes">Yes (Issue copy of Birth Certificate)</option>
                <option value="No">No (Search record / Issue NAC)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Declaration Date (Page 3)</label>
              <input
                type="date"
                className={inputCls}
                value={data.declarationDate}
                onChange={(e) => update('declarationDate', e.target.value)}
              />
            </div>
          </div>

          {data.isBirthCertAvailable === 'Yes' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <label className={labelCls}>35.a Birth Registration Number *</label>
                <input
                  className={inputCls}
                  value={data.prevBirthRegNo}
                  onChange={(e) => update('prevBirthRegNo', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>35.b Date of Registration *</label>
                <input
                  type="text"
                  className={inputCls}
                  value={data.prevBirthRegDate}
                  onChange={(e) => update('prevBirthRegDate', e.target.value)}
                  placeholder="DD/MM/YYYY"
                />
              </div>
              <div>
                <label className={labelCls}>35.c No. of Copies Required</label>
                <input
                  className={inputCls}
                  value={data.copiesRequired}
                  onChange={(e) => update('copiesRequired', e.target.value)}
                  placeholder="e.g. 2"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-amber-50/60 border border-amber-200">
            <div>
              <label className={labelCls}>45. Number of Years for Record Search (NAC)</label>
              <select
                className={inputCls}
                value={data.nacSearchYears}
                onChange={(e) =>
                  update('nacSearchYears', e.target.value as BirthFormData['nacSearchYears'])
                }
              >
                <option value="">Select</option>
                <option value="1">1 Year</option>
                <option value="2">2 Years</option>
                <option value="3">3 Years (Required if DOB &gt; 1 year old)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>From (YYYY)</label>
              <input
                className={inputCls}
                value={data.nacSearchFromYear}
                onChange={(e) => update('nacSearchFromYear', e.target.value)}
                placeholder="e.g. 2019"
              />
            </div>
            <div>
              <label className={labelCls}>To (YYYY)</label>
              <input
                className={inputCls}
                value={data.nacSearchToYear}
                onChange={(e) => update('nacSearchToYear', e.target.value)}
                placeholder="e.g. 2021"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'additional' && (formType === 'delayed-birth-7p' || formType === 'delayed-birth-11p') && (
        <div className="space-y-5">
          {/* Informant & Block Office */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-2">
              <h3 className="text-base font-semibold text-slate-900">
                39–41. Informant, NAC & Block Office (Page 3)
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.informantSameAsApplicant}
                  onChange={(e) => update('informantSameAsApplicant', e.target.checked)}
                />
                Informant is same as Applicant
              </label>
            </div>

            {!data.informantSameAsApplicant && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>39(a). Informant's Name *</label>
                  <input
                    className={inputCls}
                    value={data.informantName}
                    onChange={(e) => update('informantName', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>39(b). Informant's Address *</label>
                  <input
                    className={inputCls}
                    value={data.informantAddress}
                    onChange={(e) => update('informantAddress', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* NAC Table up to 4 entries */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={labelCls}>
                  40. Non-Availability Certificate (NAC) Details (up to 4 entries)
                </label>
                {data.nacEntries.length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      update('nacEntries', [
                        ...data.nacEntries,
                        { certificateNo: '', issueDate: '', fromDate: '', toDate: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add NAC Entry
                  </button>
                )}
              </div>

              {data.nacEntries.map((nac, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div>
                    <label className="text-[11px] text-slate-600">Certificate No *</label>
                    <input
                      className={inputCls}
                      value={nac.certificateNo}
                      onChange={(e) => {
                        const next = [...data.nacEntries];
                        next[idx] = { ...nac, certificateNo: e.target.value };
                        update('nacEntries', next);
                      }}
                      placeholder={`NAC #${idx + 1}`}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600">Issue Date *</label>
                    <input
                      type="date"
                      className={inputCls}
                      value={nac.issueDate}
                      onChange={(e) => {
                        const next = [...data.nacEntries];
                        next[idx] = { ...nac, issueDate: e.target.value };
                        update('nacEntries', next);
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600">Search From *</label>
                    <input
                      type="date"
                      className={inputCls}
                      value={nac.fromDate}
                      onChange={(e) => {
                        const next = [...data.nacEntries];
                        next[idx] = { ...nac, fromDate: e.target.value };
                        update('nacEntries', next);
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600">Search To *</label>
                    <input
                      type="date"
                      className={inputCls}
                      value={nac.toDate}
                      onChange={(e) => {
                        const next = [...data.nacEntries];
                        next[idx] = { ...nac, toDate: e.target.value };
                        update('nacEntries', next);
                      }}
                    />
                  </div>
                  <div className="flex justify-end">
                    {data.nacEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'nacEntries',
                            data.nacEntries.filter((_, i) => i !== idx)
                          )
                        }
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        title="Remove entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>41. Block Office (office to which application to be sent)</label>
                <input
                  className={inputCls}
                  value={data.blockOffice}
                  onChange={(e) => update('blockOffice', e.target.value)}
                  placeholder="e.g. SMO / Block Office, Jagraon"
                />
              </div>
              <div>
                <label className={labelCls}>Declaration Date (Page 4 & 7)</label>
                <input
                  type="date"
                  className={inputCls}
                  value={data.declarationDate}
                  onChange={(e) => update('declarationDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Witnesses (Page 5) */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Witnesses of Two Credible Persons (Page 5)
            </h3>
            <p className="text-xs text-slate-500">
              Note: Witness signatures and official stamps/seals will be left blank for manual signing.
            </p>
            {(['witness1', 'witness2'] as const).map((key, idx) => {
              const w = data[key];
              const updateW = (patch: Partial<WitnessInfo>) => update(key, { ...w, ...patch });
              return (
                <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <label className={labelCls}>Witness {idx + 1} Full Name</label>
                    <input
                      className={inputCls}
                      value={w.name}
                      onChange={(e) => updateW({ name: e.target.value })}
                      placeholder="Full name"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Designation</label>
                    <select
                      className={inputCls}
                      value={w.designation}
                      onChange={(e) => updateW({ designation: e.target.value as WitnessInfo['designation'] })}
                    >
                      <option value="">Select</option>
                      <option value="Sarpanch">Sarpanch</option>
                      <option value="Panch">Panch</option>
                      <option value="Municipal Councilor">Municipal Councilor</option>
                      <option value="MLA">MLA</option>
                      <option value="MP">MP</option>
                      <option value="Gazetted Officer">Gazetted Officer</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Village / Ward / Department</label>
                    <input
                      className={inputCls}
                      value={w.areaOrDepartment}
                      onChange={(e) => updateW({ areaOrDepartment: e.target.value })}
                      placeholder="e.g. Gram Panchayat Sidhwan"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Attached Documents Checklist (Pages 3-4) */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Part 3 — Attached Documents Checklist (Pages 3–4)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-slate-700">Within One Year</div>
                {(
                  [
                    ['idResidenceProof', '1. ID cum Residence Proof of Applicant'],
                    ['affidavit', '2. Affidavit attested by Magistrate / Notary'],
                    ['nac', '3. Non-Availability Certificate (NAC)'],
                    ['birthProof', '4. Proof of birth (hospital report / immunization card)'],
                    ['twoWitnesses', '5. Witnesses of two credible persons'],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.attachedDocuments.withinOneYear[k]}
                      onChange={(e) =>
                        update('attachedDocuments', {
                          ...data.attachedDocuments,
                          withinOneYear: {
                            ...data.attachedDocuments.withinOneYear,
                            [k]: e.target.checked,
                          },
                        })
                      }
                    />
                    {lbl}
                  </label>
                ))}
              </div>
              <div className="space-y-2">
                <div className="font-semibold text-slate-700">After One Year</div>
                {(
                  [
                    ['idResidenceProof', '1. ID cum Residence Proof of Applicant'],
                    ['selfDeclaration', '2. Self-declaration (Prescribed format)'],
                    ['twoWitnesses', '3. Witnesses of two credible persons'],
                    ['threeYearNac', '4. NAC of 3 years search'],
                    ['birthProof', '5. Proof of birth (hospital / school / passport / Aadhar)'],
                    ['siblingProof', '6. Sibling birth/school proof (if applicable)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.attachedDocuments.afterOneYear[k]}
                      onChange={(e) =>
                        update('attachedDocuments', {
                          ...data.attachedDocuments,
                          afterOneYear: {
                            ...data.attachedDocuments.afterOneYear,
                            [k]: e.target.checked,
                          },
                        })
                      }
                    />
                    {lbl}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Self-Declaration (Pages 6-7) */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-2">
              <h3 className="text-base font-semibold text-slate-900">
                Self-Declaration Details (Pages 6–7)
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.includeSelfDeclaration || afterOneYear}
                  onChange={(e) => update('includeSelfDeclaration', e.target.checked)}
                />
                Fill Self-Declaration (Pages 6–7)
              </label>
            </div>

            {(data.includeSelfDeclaration || afterOneYear) && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>4. Paternal (Dadke) Village</label>
                    <input
                      className={inputCls}
                      value={data.selfDeclPaternalVillage}
                      onChange={(e) => update('selfDeclPaternalVillage', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>4. Paternal Tehsil / District</label>
                    <input
                      className={inputCls}
                      value={data.selfDeclPaternalTehsilDistrict}
                      onChange={(e) => update('selfDeclPaternalTehsilDistrict', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>4. Maternal (Nanke) Village</label>
                    <input
                      className={inputCls}
                      value={data.selfDeclMaternalVillage}
                      onChange={(e) => update('selfDeclMaternalVillage', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>4. Maternal Tehsil / District</label>
                    <input
                      className={inputCls}
                      value={data.selfDeclMaternalTehsilDistrict}
                      onChange={(e) => update('selfDeclMaternalTehsilDistrict', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(data.placeOfBirthType === 'Home' || formType === 'delayed-birth-11p') && (
                    <div>
                      <label className={labelCls}>2. Dai / Midwife Name (Home Birth)</label>
                      <input
                        className={inputCls}
                        value={data.selfDeclDaiName}
                        onChange={(e) => update('selfDeclDaiName', e.target.value)}
                      />
                    </div>
                  )}
                  <div>
                    <label className={labelCls}>8. Total Live Children in Family</label>
                    <input
                      className={inputCls}
                      value={data.selfDeclTotalLiveChildren}
                      onChange={(e) => update('selfDeclTotalLiveChildren', e.target.value)}
                      placeholder="e.g. 2"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>10. Purpose of Birth Certificate</label>
                    <input
                      className={inputCls}
                      value={data.selfDeclPurpose}
                      onChange={(e) => update('selfDeclPurpose', e.target.value)}
                      placeholder="e.g. School admission / Passport"
                    />
                  </div>
                </div>

                {/* Sibling rows for Item 8 on Page 6 */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className={labelCls}>
                      8. Live Children in Family (up to 3 rows on Page 6)
                    </label>
                    {data.selfDeclSiblings.length < 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          update('selfDeclSiblings', [
                            ...data.selfDeclSiblings,
                            {
                              birthOrder: String(data.selfDeclSiblings.length + 1),
                              name: '',
                              gender: '',
                              dob: '',
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Child Row
                      </button>
                    )}
                  </div>
                  {data.selfDeclSiblings.map((sib, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200"
                    >
                      <input
                        className={inputCls}
                        value={sib.birthOrder}
                        onChange={(e) => {
                          const next = [...data.selfDeclSiblings];
                          next[idx] = { ...sib, birthOrder: e.target.value };
                          update('selfDeclSiblings', next);
                        }}
                        placeholder="Order (1, 2...)"
                      />
                      <input
                        className={inputCls}
                        value={sib.name}
                        onChange={(e) => {
                          const next = [...data.selfDeclSiblings];
                          next[idx] = { ...sib, name: e.target.value };
                          update('selfDeclSiblings', next);
                        }}
                        placeholder="Child Name"
                      />
                      <select
                        className={inputCls}
                        value={sib.gender}
                        onChange={(e) => {
                          const next = [...data.selfDeclSiblings];
                          next[idx] = { ...sib, gender: e.target.value as Gender };
                          update('selfDeclSiblings', next);
                        }}
                      >
                        <option value="">Gender</option>
                        <option value="Male">Male (ਲੜਕਾ)</option>
                        <option value="Female">Female (ਲੜਕੀ)</option>
                      </select>
                      <input
                        type="date"
                        className={inputCls}
                        value={sib.dob}
                        onChange={(e) => {
                          const next = [...data.selfDeclSiblings];
                          next[idx] = { ...sib, dob: e.target.value };
                          update('selfDeclSiblings', next);
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {formType === 'delayed-birth-11p' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2">
                Pages 8–11 Annexures (Dai Certificate, Nanke Declaration &amp; D.P.H. 361 Birth Report)
              </h3>
              <p className="text-xs text-slate-500">
                Child, parents, address, and birth date details are auto-mapped from Tabs 1–3. Fill any additional annexure fields below:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Dai Husband Name (Pages 8–9)</label>
                  <input
                    className={inputCls}
                    value={data.daiHusbandName}
                    onChange={(e) => update('daiHusbandName', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Dai Age (Page 9)</label>
                  <input
                    className={inputCls}
                    value={data.daiAge}
                    onChange={(e) => update('daiAge', e.target.value)}
                    placeholder="e.g. 52"
                  />
                </div>
                <div>
                  <label className={labelCls}>Dai Village (Pages 8–9)</label>
                  <input
                    className={inputCls}
                    value={data.daiVillage}
                    onChange={(e) => update('daiVillage', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className={labelCls}>Nanke Declarant Name (Page 10)</label>
                  <input
                    className={inputCls}
                    value={data.nankeDeclarantName}
                    onChange={(e) => update('nankeDeclarantName', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nanke Father / Husband Name</label>
                  <input
                    className={inputCls}
                    value={data.nankeFatherOrHusbandName}
                    onChange={(e) => update('nankeFatherOrHusbandName', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nanke Address (Page 10)</label>
                  <input
                    className={inputCls}
                    value={data.nankeAddress}
                    onChange={(e) => update('nankeAddress', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className={labelCls}>Father Education (Page 11)</label>
                  <input
                    className={inputCls}
                    value={data.fatherEducation}
                    onChange={(e) => update('fatherEducation', e.target.value)}
                    placeholder="e.g. 10th Pass"
                  />
                </div>
                <div>
                  <label className={labelCls}>Mother Education (Page 11)</label>
                  <input
                    className={inputCls}
                    value={data.motherEducation}
                    onChange={(e) => update('motherEducation', e.target.value)}
                    placeholder="e.g. 12th Pass"
                  />
                </div>
                <div>
                  <label className={labelCls}>Father Occupation (Page 11)</label>
                  <input
                    className={inputCls}
                    value={data.fatherOccupation}
                    onChange={(e) => update('fatherOccupation', e.target.value)}
                    placeholder="e.g. Farming"
                  />
                </div>
                <div>
                  <label className={labelCls}>Mother Occupation (Page 11)</label>
                  <input
                    className={inputCls}
                    value={data.motherOccupation}
                    onChange={(e) => update('motherOccupation', e.target.value)}
                    placeholder="e.g. Housewife"
                  />
                </div>
                <div>
                  <label className={labelCls}>Mother Age at Marriage (Page 11)</label>
                  <input
                    className={inputCls}
                    value={data.motherAgeAtMarriage}
                    onChange={(e) => update('motherAgeAtMarriage', e.target.value)}
                    placeholder="e.g. 22"
                  />
                </div>
                <div>
                  <label className={labelCls}>Birth Weight (kg, Page 11)</label>
                  <input
                    className={inputCls}
                    value={data.birthWeightKg}
                    onChange={(e) => update('birthWeightKg', e.target.value)}
                    placeholder="e.g. 3.1"
                  />
                </div>
                <div>
                  <label className={labelCls}>Pregnancy Duration (Weeks)</label>
                  <input
                    className={inputCls}
                    value={data.pregnancyDurationWeeks}
                    onChange={(e) => update('pregnancyDurationWeeks', e.target.value)}
                    placeholder="e.g. 39"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
        >
          ← Back to PDF Upload
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm cursor-pointer"
        >
          Review Mapped Fields & Preview PDF →
        </button>
      </div>
    </div>
  );
};
