import type {
  BirthFormData,
  FieldValueSource,
  MappedPdfField,
  MaritalStatus,
  MissingFieldWarning,
} from '../types/form';
import { toPunjabi } from './punjabiTransliterator';

export const createInitialFormData = (): BirthFormData => ({
  applicantName: '',
  applicantFatherName: '',
  applicantMotherName: '',
  applicantDob: '',
  applicantAge: '',
  applicantGender: '',
  applicantMaritalStatus: '',
  applicantSpouseName: '',
  applicantMobile: '',
  applicantEmail: '',
  applicantRegion: '',
  applicantPermanentAddress: '',
  applicantPermanentPin: '',
  applicantPermanentTehsil: '',
  applicantPermanentDistrict: '',
  applicantPermanentState: 'Punjab',
  applicantPermanentVillage: '',
  correspondenceSameAsPermanent: false,
  applicantCorrespondenceAddress: '',
  applicantCorrespondencePin: '',
  applicantCorrespondenceTehsil: '',
  applicantCorrespondenceDistrict: '',
  applicantCorrespondenceState: 'Punjab',
  applicantCorrespondenceVillage: '',

  relationWithBeneficiary: '',
  relationOtherText: '',
  childName: '',
  childMotherName: '',
  childFatherName: '',
  childGrandfatherName: '',
  childGender: '',
  fatherReligion: '',
  childDobUnknown: false,
  childDob: '',
  childAgeIfUnknown: '',
  childMaritalStatus: '',
  childSpouseName: '',
  childSpouseAddress: '',
  motherAgeAtBirth: '',
  birthOrder: '',
  parentsAddressAtBirth: '',
  parentsPermanentSameAsAtBirth: false,
  parentsPermanentAddress: '',
  reasonForDelayedRegistration: '',

  registrationRegion: '',
  registrationDistrict: '',
  registrationTehsil: '',
  placeOfBirthType: '',
  institutionNameAndAddress: '',
  homeOrOtherBirthAddress: '',

  informantSameAsApplicant: false,
  informantName: '',
  informantAddress: '',
  nacEntries: [{ certificateNo: '', issueDate: '', fromDate: '', toDate: '' }],
  blockOffice: '',

  attachedDocuments: {
    withinOneYear: {
      idResidenceProof: false,
      affidavit: false,
      nac: false,
      birthProof: false,
      twoWitnesses: false,
    },
    afterOneYear: {
      idResidenceProof: false,
      selfDeclaration: false,
      twoWitnesses: false,
      threeYearNac: false,
      birthProof: false,
      siblingProof: false,
    },
  },

  declarationDate: '',

  witness1: { name: '', designation: '', areaOrDepartment: '' },
  witness2: { name: '', designation: '', areaOrDepartment: '' },

  includeSelfDeclaration: false,
  selfDeclDaiName: '',
  selfDeclPaternalVillage: '',
  selfDeclPaternalTehsilDistrict: '',
  selfDeclMaternalVillage: '',
  selfDeclMaternalTehsilDistrict: '',
  selfDeclTotalLiveChildren: '',
  selfDeclSiblings: [{ birthOrder: '1', name: '', gender: '', dob: '' }],
  selfDeclPurpose: '',

  isBirthCertAvailable: '',
  prevBirthRegNo: '',
  prevBirthRegDate: '',
  copiesRequired: '',
  ruralPoliceStation: '',
  ruralRevenueBlock: '',
  ruralPhcChcName: '',
  urbanMunicipalBody: '',
  nacSearchYears: '',
  nacSearchFromYear: '',
  nacSearchToYear: '',

  daiHusbandName: '',
  daiAge: '',
  daiVillage: '',
  nankeDeclarantName: '',
  nankeFatherOrHusbandName: '',
  nankeAddress: '',
  fatherEducation: '',
  motherEducation: '',
  fatherOccupation: '',
  motherOccupation: '',
  motherAgeAtMarriage: '',
  deliveryAttentionType: '',
  deliveryMethod: '',
  birthWeightKg: '',
  pregnancyDurationWeeks: '',
});

export function shouldShowSpouse(status: MaritalStatus): boolean {
  return status === 'Married' || status === 'Separated' || status === 'Widowed';
}

export function calculateAgeYears(dobIso: string, referenceIso?: string): string {
  if (!dobIso) return '';
  const dob = new Date(dobIso);
  if (Number.isNaN(dob.getTime())) return '';
  const ref = referenceIso ? new Date(referenceIso) : new Date();
  if (Number.isNaN(ref.getTime())) return '';

  let age = ref.getFullYear() - dob.getFullYear();
  const m = ref.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? String(age) : '';
}

/**
 * Returns true if the birth occurred more than 1 year (365 days) before the reference/declaration date.
 */
export function isRegistrationAfterOneYear(childDob: string, referenceDate?: string): boolean {
  if (!childDob) return false;
  const dob = new Date(childDob);
  if (Number.isNaN(dob.getTime())) return false;
  const ref = referenceDate ? new Date(referenceDate) : new Date();
  if (Number.isNaN(ref.getTime())) return false;

  const oneYearLater = new Date(dob);
  oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
  return ref > oneYearLater;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  // Convert YYYY-MM-DD -> DD/MM/YYYY for Indian government forms
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return isoDate;
}

export function validateMandatoryFields(data: BirthFormData): MissingFieldWarning[] {
  const missing: MissingFieldWarning[] = [];
  const check = (cond: boolean, id: string, label: string, section: string, page: number) => {
    if (cond) missing.push({ id, label, section, page });
  };

  // Page 1
  check(!data.applicantName.trim(), 'applicantName', 'Applicant Full Name', 'Applicant Details', 1);
  check(!data.applicantFatherName.trim(), 'applicantFatherName', "Applicant Father's Name", 'Applicant Details', 1);
  check(!data.applicantMotherName.trim(), 'applicantMotherName', "Applicant Mother's Name", 'Applicant Details', 1);
  check(!data.applicantDob.trim(), 'applicantDob', 'Applicant Date of Birth', 'Applicant Details', 1);
  check(!data.applicantGender, 'applicantGender', 'Applicant Gender', 'Applicant Details', 1);
  check(!data.applicantMaritalStatus, 'applicantMaritalStatus', 'Applicant Marital Status', 'Applicant Details', 1);
  if (shouldShowSpouse(data.applicantMaritalStatus)) {
    check(!data.applicantSpouseName.trim(), 'applicantSpouseName', 'Applicant Spouse Name', 'Applicant Details', 1);
  }
  check(!data.applicantMobile.trim(), 'applicantMobile', 'Applicant Mobile Number', 'Applicant Details', 1);
  check(!data.applicantRegion, 'applicantRegion', 'Applicant Region (Rural/Urban)', 'Applicant Details', 1);
  check(!data.applicantPermanentAddress.trim(), 'applicantPermanentAddress', 'Permanent Address', 'Applicant Details', 1);
  check(!data.applicantPermanentPin.trim(), 'applicantPermanentPin', 'Permanent PIN Code', 'Applicant Details', 1);
  check(!data.applicantPermanentTehsil.trim(), 'applicantPermanentTehsil', 'Permanent Tehsil', 'Applicant Details', 1);
  check(!data.applicantPermanentDistrict.trim(), 'applicantPermanentDistrict', 'Permanent District', 'Applicant Details', 1);
  check(!data.applicantPermanentState.trim(), 'applicantPermanentState', 'Permanent State', 'Applicant Details', 1);
  if (data.applicantRegion === 'Rural') {
    check(!data.applicantPermanentVillage.trim(), 'applicantPermanentVillage', 'Permanent Village', 'Applicant Details', 1);
  }

  const corrAddr = data.correspondenceSameAsPermanent
    ? data.applicantPermanentAddress
    : data.applicantCorrespondenceAddress;
  check(!corrAddr.trim(), 'applicantCorrespondenceAddress', 'Correspondence Address', 'Applicant Details', 1);

  check(!data.relationWithBeneficiary, 'relationWithBeneficiary', 'Relation with Beneficiary', 'Service Details', 1);
  check(!data.childName.trim(), 'childName', "Child's Name", 'Beneficiary Details', 1);

  // Page 2
  check(!data.childMotherName.trim(), 'childMotherName', "Child's Mother Name", 'Beneficiary Details', 2);
  check(!data.childFatherName.trim(), 'childFatherName', "Child's Father Name", 'Beneficiary Details', 2);
  check(!data.childGrandfatherName.trim(), 'childGrandfatherName', "Child's Grandfather Name", 'Beneficiary Details', 2);
  check(!data.childGender, 'childGender', "Child's Gender", 'Beneficiary Details', 2);
  check(!data.fatherReligion, 'fatherReligion', "Father's Religion", 'Beneficiary Details', 2);
  if (!data.childDobUnknown) {
    check(!data.childDob.trim(), 'childDob', "Child's Date of Birth", 'Beneficiary Details', 2);
  } else {
    check(!data.childAgeIfUnknown.trim(), 'childAgeIfUnknown', "Child's Age (DOB unknown)", 'Beneficiary Details', 2);
  }
  check(!data.childMaritalStatus, 'childMaritalStatus', "Child's Marital Status", 'Beneficiary Details', 2);
  check(!data.motherAgeAtBirth.trim(), 'motherAgeAtBirth', "Mother's Age at Childbirth", 'Beneficiary Details', 2);
  check(!data.birthOrder.trim(), 'birthOrder', 'Order No. of Birth', 'Beneficiary Details', 2);
  check(!data.parentsAddressAtBirth.trim(), 'parentsAddressAtBirth', 'Parents Address at Birth', 'Beneficiary Details', 2);
  const parentsPerm = data.parentsPermanentSameAsAtBirth
    ? data.parentsAddressAtBirth
    : data.parentsPermanentAddress;
  check(!parentsPerm.trim(), 'parentsPermanentAddress', 'Parents Permanent Address', 'Beneficiary Details', 2);
  check(!data.reasonForDelayedRegistration.trim(), 'reasonForDelayedRegistration', 'Reason for Late Entry', 'Beneficiary Details', 2);

  check(!data.registrationRegion, 'registrationRegion', 'Registration Region', 'Birthplace Details', 2);
  check(!data.registrationDistrict.trim(), 'registrationDistrict', 'Registration District', 'Birthplace Details', 2);
  check(!data.registrationTehsil.trim(), 'registrationTehsil', 'Registration Tehsil', 'Birthplace Details', 2);
  check(!data.placeOfBirthType, 'placeOfBirthType', 'Place of Birth Type', 'Birthplace Details', 2);

  if (data.placeOfBirthType === 'Govt. hospital' || data.placeOfBirthType === 'Private Hospital') {
    check(!data.institutionNameAndAddress.trim(), 'institutionNameAndAddress', 'Hospital / Institution Name & Address', 'Birthplace Details', 2);
  } else if (data.placeOfBirthType === 'Home' || data.placeOfBirthType === 'Others') {
    check(!data.homeOrOtherBirthAddress.trim(), 'homeOrOtherBirthAddress', 'Home / Other Birthplace Address', 'Birthplace Details', 3);
  }

  // Page 3
  const infName = data.informantSameAsApplicant ? data.applicantName : data.informantName;
  check(!infName.trim(), 'informantName', "Informant's Name", 'Additional Details', 3);
  const hasAnyNac = data.nacEntries.some((n) => n.certificateNo.trim().length > 0);
  check(!hasAnyNac, 'nacEntries', 'Non-Availability Certificate (NAC) Details', 'Additional Details', 3);

  return missing;
}

export interface PunjabiOverrides {
  [fieldId: string]: string;
}

export function buildMappedPdfFields(
  data: BirthFormData,
  punjabiOverrides: PunjabiOverrides = {},
  aiTranslatedFields: Record<string, string> = {},
  includeAnnexures = false
): MappedPdfField[] {
  const fields: MappedPdfField[] = [];

  const addText = (
    id: string,
    page: number,
    label: string,
    section: string,
    value: string,
    box: { x: number; y: number; width: number; height: number },
    opts?: { source?: FieldValueSource; fontSize?: number; maxLines?: number; mandatory?: boolean }
  ) => {
    fields.push({
      id,
      page,
      label,
      section,
      kind: 'text',
      value,
      source: opts?.source ?? 'user',
      box,
      fontSize: opts?.fontSize ?? 9,
      maxLines: opts?.maxLines ?? 1,
      mandatory: opts?.mandatory,
    });
  };

  const addPunjabi = (
    id: string,
    page: number,
    label: string,
    section: string,
    englishSourceText: string,
    box: { x: number; y: number; width: number; height: number },
    opts?: { fontSize?: number; maxLines?: number; mandatory?: boolean }
  ) => {
    const edited = punjabiOverrides[id];
    const aiTranslated = aiTranslatedFields[id];
    let value = '';
    let source: FieldValueSource = 'ai-transliterated';

    if (edited !== undefined) {
      value = edited;
      source = 'user-edited';
    } else if (aiTranslated) {
      value = aiTranslated;
      source = 'ai-translated';
    } else if (englishSourceText.trim()) {
      value = toPunjabi(englishSourceText);
      source = 'ai-transliterated';
    }

    fields.push({
      id,
      page,
      label,
      section,
      kind: 'punjabi',
      value,
      source,
      box,
      fontSize: opts?.fontSize ?? 9.5,
      maxLines: opts?.maxLines ?? 2,
      mandatory: opts?.mandatory,
    });
  };

  const addCheck = (
    id: string,
    page: number,
    label: string,
    section: string,
    checked: boolean,
    x: number,
    y: number,
    source: FieldValueSource = 'user'
  ) => {
    fields.push({
      id,
      page,
      label,
      section,
      kind: 'checkbox',
      value: checked ? '✓' : '',
      checked,
      source,
      box: { x, y, width: 0.018, height: 0.016 },
    });
  };

  // ==================== PAGE 1 ====================
  addText('p1_applicantName', 1, '1. Applicant Name', 'Part 1 - Applicant', data.applicantName, { x: 0.352, y: 0.332, width: 0.43, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_applicantFather', 1, '2. Father Name', 'Part 1 - Applicant', data.applicantFatherName, { x: 0.352, y: 0.349, width: 0.43, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_applicantMother', 1, "3. Mother's Name", 'Part 1 - Applicant', data.applicantMotherName, { x: 0.352, y: 0.366, width: 0.43, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_applicantDob', 1, '4. Date of Birth', 'Part 1 - Applicant', formatDisplayDate(data.applicantDob), { x: 0.352, y: 0.383, width: 0.20, height: 0.015 }, { fontSize: 8.5, mandatory: true });

  const computedAppAge = data.applicantAge.trim() || calculateAgeYears(data.applicantDob, data.declarationDate);
  addText('p1_applicantAge', 1, '4. Age', 'Part 1 - Applicant', computedAppAge, { x: 0.618, y: 0.383, width: 0.16, height: 0.015 }, {
    fontSize: 8.5,
    source: data.applicantAge.trim() ? 'user' : 'auto-mapped',
  });

  addCheck('p1_gender_male', 1, '5. Gender: Male', 'Part 1 - Applicant', data.applicantGender === 'Male', 0.418, 0.397);
  addCheck('p1_gender_female', 1, '5. Gender: Female', 'Part 1 - Applicant', data.applicantGender === 'Female', 0.542, 0.397);
  addCheck('p1_gender_trans', 1, '5. Gender: Transgender', 'Part 1 - Applicant', data.applicantGender === 'Transgender', 0.698, 0.397);

  addCheck('p1_ms_married', 1, '6. Marital Status: Married', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Married', 0.410, 0.414);
  addCheck('p1_ms_unmarried', 1, '6. Marital Status: Unmarried', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Unmarried', 0.548, 0.414);
  addCheck('p1_ms_divorced', 1, '6. Marital Status: Divorced', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Divorced', 0.643, 0.414);
  addCheck('p1_ms_separated', 1, '6. Marital Status: Separated', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Separated', 0.790, 0.414);
  addCheck('p1_ms_widowed', 1, '6. Marital Status: Widowed', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Widowed', 0.902, 0.414);

  if (shouldShowSpouse(data.applicantMaritalStatus)) {
    addText('p1_spouseName', 1, '7. Spouse Name', 'Part 1 - Applicant', data.applicantSpouseName, { x: 0.576, y: 0.434, width: 0.36, height: 0.015 }, { fontSize: 8.5 });
  }

  addText('p1_mobile', 1, '8. Contact Number', 'Part 1 - Applicant', data.applicantMobile, { x: 0.352, y: 0.452, width: 0.21, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_email', 1, '8. Email ID', 'Part 1 - Applicant', data.applicantEmail, { x: 0.635, y: 0.452, width: 0.30, height: 0.015 }, { fontSize: 8.5 });

  addCheck('p1_region_rural', 1, '9. Region: Rural', 'Part 1 - Applicant', data.applicantRegion === 'Rural', 0.422, 0.466);
  addCheck('p1_region_urban', 1, '9. Region: Urban', 'Part 1 - Applicant', data.applicantRegion === 'Urban', 0.658, 0.466);

  addText('p1_permAddr', 1, '10. Permanent Address', 'Part 1 - Applicant', data.applicantPermanentAddress, { x: 0.352, y: 0.488, width: 0.58, height: 0.028 }, { maxLines: 2, fontSize: 8, mandatory: true });
  addText('p1_permPin', 1, '11. PIN Code', 'Part 1 - Applicant', data.applicantPermanentPin, { x: 0.215, y: 0.520, width: 0.12, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_permTehsil', 1, '12. Sub District/Tehsil', 'Part 1 - Applicant', data.applicantPermanentTehsil, { x: 0.580, y: 0.520, width: 0.35, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_permDistrict', 1, '13. District', 'Part 1 - Applicant', data.applicantPermanentDistrict, { x: 0.215, y: 0.537, width: 0.12, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  addText('p1_permState', 1, '14. State', 'Part 1 - Applicant', data.applicantPermanentState, { x: 0.580, y: 0.537, width: 0.35, height: 0.015 }, { fontSize: 8.5, mandatory: true });
  if (data.applicantRegion === 'Rural') {
    addText('p1_permVillage', 1, '15. Village (Rural)', 'Part 1 - Applicant', data.applicantPermanentVillage, { x: 0.352, y: 0.553, width: 0.58, height: 0.015 }, { fontSize: 8.5 });
  }

  addCheck('p1_corrSame', 1, 'Correspondence same as permanent', 'Part 1 - Applicant', data.correspondenceSameAsPermanent, 0.312, 0.568);

  const corrSrc: FieldValueSource = data.correspondenceSameAsPermanent ? 'auto-mapped' : 'user';
  const corrAddress = data.correspondenceSameAsPermanent ? data.applicantPermanentAddress : data.applicantCorrespondenceAddress;
  const corrPin = data.correspondenceSameAsPermanent ? data.applicantPermanentPin : data.applicantCorrespondencePin;
  const corrTehsil = data.correspondenceSameAsPermanent ? data.applicantPermanentTehsil : data.applicantCorrespondenceTehsil;
  const corrDistrict = data.correspondenceSameAsPermanent ? data.applicantPermanentDistrict : data.applicantCorrespondenceDistrict;
  const corrState = data.correspondenceSameAsPermanent ? data.applicantPermanentState : data.applicantCorrespondenceState;
  const corrVillage = data.correspondenceSameAsPermanent ? data.applicantPermanentVillage : data.applicantCorrespondenceVillage;

  addText('p1_corrAddr', 1, '16. Address of Correspondence', 'Part 1 - Applicant', corrAddress, { x: 0.352, y: 0.631, width: 0.58, height: 0.028 }, { source: corrSrc, maxLines: 2, fontSize: 8, mandatory: true });
  addText('p1_corrPin', 1, '17. Correspondence PIN Code', 'Part 1 - Applicant', corrPin, { x: 0.215, y: 0.662, width: 0.12, height: 0.015 }, { fontSize: 8.5, source: corrSrc });
  addText('p1_corrTehsil', 1, '18. Correspondence Sub District', 'Part 1 - Applicant', corrTehsil, { x: 0.580, y: 0.662, width: 0.35, height: 0.015 }, { fontSize: 8.5, source: corrSrc });
  addText('p1_corrDistrict', 1, '19. Correspondence District', 'Part 1 - Applicant', corrDistrict, { x: 0.215, y: 0.679, width: 0.12, height: 0.015 }, { fontSize: 8.5, source: corrSrc });
  addText('p1_corrState', 1, '20. Correspondence State', 'Part 1 - Applicant', corrState, { x: 0.580, y: 0.679, width: 0.35, height: 0.015 }, { fontSize: 8.5, source: corrSrc });
  if (data.applicantRegion === 'Rural') {
    addText('p1_corrVillage', 1, '21. Correspondence Village', 'Part 1 - Applicant', corrVillage, { x: 0.352, y: 0.696, width: 0.58, height: 0.015 }, { fontSize: 8.5, source: corrSrc });
  }

  // Part 2
  addCheck('p1_rel_self', 1, '22. Relation: Self', 'Part 2 - Service', data.relationWithBeneficiary === 'Self', 0.382, 0.766);
  addCheck('p1_rel_others', 1, '22. Relation: Others', 'Part 2 - Service', data.relationWithBeneficiary === 'Others', 0.382, 0.784);
  if (data.relationWithBeneficiary === 'Others') {
    addText('p1_rel_otherText', 1, '22. Relation Specify', 'Part 2 - Service', data.relationOtherText, { x: 0.385, y: 0.820, width: 0.34, height: 0.015 }, { fontSize: 8.5 });
  }

  addText('p1_childName_en', 1, '23. Name of Child (English)', 'Part 2 - Service', data.childName, { x: 0.365, y: 0.892, width: 0.28, height: 0.016 }, { fontSize: 8.5, mandatory: true });
  addPunjabi('p1_childName_pa', 1, '23. Name of Child (Punjabi)', 'Part 2 - Service', data.childName, { x: 0.690, y: 0.892, width: 0.25, height: 0.018 }, { maxLines: 1, fontSize: 9, mandatory: true });

  // ==================== PAGE 2 ====================
  addText('p2_childMother', 2, "24. Child's Mother Name (English)", 'Beneficiary Details', data.childMotherName, { x: 0.372, y: 0.105, width: 0.28, height: 0.017 }, { fontSize: 8.5, mandatory: true });
  addPunjabi('p2_childMother_pa', 2, "24. Child's Mother Name (Punjabi)", 'Beneficiary Details', data.childMotherName, { x: 0.675, y: 0.104, width: 0.25, height: 0.018 }, { maxLines: 1, fontSize: 9, mandatory: true });
  addText('p2_childFather', 2, "25. Father's Name (English)", 'Beneficiary Details', data.childFatherName, { x: 0.372, y: 0.125, width: 0.28, height: 0.017 }, { fontSize: 8.5, mandatory: true });
  addPunjabi('p2_childFather_pa', 2, "25. Father's Name (Punjabi)", 'Beneficiary Details', data.childFatherName, { x: 0.675, y: 0.124, width: 0.25, height: 0.018 }, { maxLines: 1, fontSize: 9, mandatory: true });
  addText('p2_grandFather', 2, "26. Grandfather's Name (English)", 'Beneficiary Details', data.childGrandfatherName, { x: 0.372, y: 0.146, width: 0.28, height: 0.017 }, { fontSize: 8.5, mandatory: true });
  addPunjabi('p2_grandFather_pa', 2, "26. Grandfather's Name (Punjabi)", 'Beneficiary Details', data.childGrandfatherName, { x: 0.675, y: 0.145, width: 0.25, height: 0.018 }, { maxLines: 1, fontSize: 9, mandatory: true });

  addCheck('p2_gender_male', 2, '27. Child Gender: Male', 'Beneficiary Details', data.childGender === 'Male', 0.402, 0.172);
  addCheck('p2_gender_female', 2, '27. Child Gender: Female', 'Beneficiary Details', data.childGender === 'Female', 0.576, 0.172);
  addCheck('p2_gender_trans', 2, '27. Child Gender: Transgender', 'Beneficiary Details', data.childGender === 'Transgender', 0.723, 0.172);

  addCheck('p2_rel_sikh', 2, '28. Religion: Sikh', 'Beneficiary Details', data.fatherReligion === 'Sikh', 0.382, 0.194);
  addCheck('p2_rel_hindu', 2, '28. Religion: Hindu', 'Beneficiary Details', data.fatherReligion === 'Hindu', 0.481, 0.194);
  addCheck('p2_rel_muslim', 2, '28. Religion: Muslim', 'Beneficiary Details', data.fatherReligion === 'Muslim', 0.590, 0.194);
  addCheck('p2_rel_christian', 2, '28. Religion: Christian', 'Beneficiary Details', data.fatherReligion === 'Christian', 0.703, 0.194);
  addCheck('p2_rel_others', 2, '28. Religion: Others', 'Beneficiary Details', data.fatherReligion === 'Others', 0.828, 0.194);

  if (!data.childDobUnknown) {
    addText('p2_childDob', 2, '29. Date of Birth', 'Beneficiary Details', formatDisplayDate(data.childDob), { x: 0.372, y: 0.224, width: 0.14, height: 0.018 }, { fontSize: 8.5, mandatory: true });
  } else {
    addText('p2_childAge', 2, '30. Age (DOB unknown)', 'Beneficiary Details', data.childAgeIfUnknown, { x: 0.765, y: 0.224, width: 0.16, height: 0.018 }, { fontSize: 8.5 });
  }

  addCheck('p2_ms_unmarried', 2, '31. Child Marital: Unmarried', 'Beneficiary Details', data.childMaritalStatus === 'Unmarried', 0.376, 0.256);
  addCheck('p2_ms_married', 2, '31. Child Marital: Married', 'Beneficiary Details', data.childMaritalStatus === 'Married', 0.473, 0.256);
  addCheck('p2_ms_divorced', 2, '31. Child Marital: Divorced', 'Beneficiary Details', data.childMaritalStatus === 'Divorced', 0.583, 0.256);
  addCheck('p2_ms_widow', 2, '31. Child Marital: Widow', 'Beneficiary Details', data.childMaritalStatus === 'Widowed', 0.708, 0.256);
  addCheck('p2_ms_separated', 2, '31. Child Marital: Separated', 'Beneficiary Details', data.childMaritalStatus === 'Separated', 0.820, 0.256);

  if (data.childMaritalStatus === 'Married' || data.childMaritalStatus === 'Widowed') {
    addText('p2_childSpouse', 2, '32. Child Spouse Name', 'Beneficiary Details', data.childSpouseName, { x: 0.372, y: 0.284, width: 0.55, height: 0.018 }, { fontSize: 8.5 });
  }

  addText('p2_motherAge', 2, '33. Age of Mother at Birth', 'Beneficiary Details', data.motherAgeAtBirth, { x: 0.372, y: 0.328, width: 0.55, height: 0.018 }, { fontSize: 8.5, mandatory: true });
  addText('p2_birthOrder', 2, '34. Order No. of Birth', 'Beneficiary Details', data.birthOrder, { x: 0.372, y: 0.363, width: 0.55, height: 0.017 }, { fontSize: 8.5, mandatory: true });

  addText('p2_parentsAddrBirth_en', 2, '35. Parents Address at Birth (English)', 'Beneficiary Details', data.parentsAddressAtBirth, { x: 0.468, y: 0.400, width: 0.45, height: 0.036 }, { maxLines: 2, fontSize: 8.5, mandatory: true });
  addPunjabi('p2_parentsAddrBirth_pa', 2, '35. Parents Address at Birth (Punjabi)', 'Beneficiary Details', data.parentsAddressAtBirth, { x: 0.468, y: 0.440, width: 0.45, height: 0.036 }, { maxLines: 2, fontSize: 9, mandatory: true });

  const parentsPermSrc: FieldValueSource = data.parentsPermanentSameAsAtBirth ? 'auto-mapped' : 'user';
  const parentsPermVal = data.parentsPermanentSameAsAtBirth ? data.parentsAddressAtBirth : data.parentsPermanentAddress;
  addText('p2_parentsAddrPerm_en', 2, '36. Parents Permanent Address (English)', 'Beneficiary Details', parentsPermVal, { x: 0.468, y: 0.498, width: 0.45, height: 0.036 }, { source: parentsPermSrc, maxLines: 2, fontSize: 8.5, mandatory: true });
  addPunjabi('p2_parentsAddrPerm_pa', 2, '36. Parents Permanent Address (Punjabi)', 'Beneficiary Details', parentsPermVal, { x: 0.468, y: 0.546, width: 0.45, height: 0.036 }, { maxLines: 2, fontSize: 9, mandatory: true });

  addText('p2_lateReason', 2, '37. Reason for Late Entry', 'Beneficiary Details', data.reasonForDelayedRegistration, { x: 0.372, y: 0.592, width: 0.55, height: 0.032 }, { maxLines: 2, fontSize: 8.5, mandatory: true });

  addCheck('p2_reg_rural', 2, '38(a). Registration Region: Rural', 'Birthplace Details', data.registrationRegion === 'Rural', 0.400, 0.642);
  addCheck('p2_reg_urban', 2, '38(a). Registration Region: Urban', 'Birthplace Details', data.registrationRegion === 'Urban', 0.640, 0.642);

  addText('p2_regDistrict', 2, '38(b). Registration District', 'Birthplace Details', data.registrationDistrict, { x: 0.375, y: 0.678, width: 0.15, height: 0.025 }, { fontSize: 8.5, mandatory: true });
  addText('p2_regTehsil', 2, '38(c). Registration Tehsil', 'Birthplace Details', data.registrationTehsil, { x: 0.855, y: 0.678, width: 0.08, height: 0.025 }, { fontSize: 8.5, mandatory: true });

  addCheck('p2_pob_govt', 2, '38(e). Place: Govt. hospital', 'Birthplace Details', data.placeOfBirthType === 'Govt. hospital', 0.371, 0.712);
  addCheck('p2_pob_priv', 2, '38(e). Place: Private Hospital', 'Birthplace Details', data.placeOfBirthType === 'Private Hospital', 0.510, 0.712);
  addCheck('p2_pob_home', 2, '38(e). Place: Home', 'Birthplace Details', data.placeOfBirthType === 'Home', 0.710, 0.712);
  addCheck('p2_pob_others', 2, '38(e). Place: Others', 'Birthplace Details', data.placeOfBirthType === 'Others', 0.852, 0.712);

  if (data.placeOfBirthType === 'Govt. hospital' || data.placeOfBirthType === 'Private Hospital') {
    addText('p2_instAddr_en', 2, '38(f). Institution Name & Address (English)', 'Birthplace Details', data.institutionNameAndAddress, { x: 0.468, y: 0.740, width: 0.45, height: 0.048 }, { maxLines: 3, fontSize: 8.5, mandatory: true });
    addPunjabi('p2_instAddr_pa', 2, '38(f). Institution Name & Address (Punjabi)', 'Birthplace Details', data.institutionNameAndAddress, { x: 0.468, y: 0.799, width: 0.45, height: 0.052 }, { maxLines: 3, fontSize: 9, mandatory: true });
  }

  // ==================== PAGE 3 ====================
  if (data.placeOfBirthType === 'Home' || data.placeOfBirthType === 'Others') {
    addText('p3_homeAddr_en', 3, '38(g). Home/Other Birthplace Address (English)', 'Birthplace Details', data.homeOrOtherBirthAddress, { x: 0.468, y: 0.106, width: 0.45, height: 0.052 }, { maxLines: 3, fontSize: 8.5, mandatory: true });
    addPunjabi('p3_homeAddr_pa', 3, '38(g). Home/Other Birthplace Address (Punjabi)', 'Birthplace Details', data.homeOrOtherBirthAddress, { x: 0.468, y: 0.177, width: 0.45, height: 0.052 }, { maxLines: 3, fontSize: 9, mandatory: true });
  }

  const infSrc: FieldValueSource = data.informantSameAsApplicant ? 'auto-mapped' : 'user';
  const infNameVal = data.informantSameAsApplicant ? data.applicantName : data.informantName;
  const infAddrVal = data.informantSameAsApplicant ? corrAddress : data.informantAddress;

  addText('p3_infName_en', 3, '39a. Informant Name (English)', 'Additional Details', infNameVal, { x: 0.478, y: 0.273, width: 0.22, height: 0.022 }, { source: infSrc, mandatory: true });
  addPunjabi('p3_infName_pa', 3, '39a. Informant Name (Punjabi)', 'Additional Details', infNameVal, { x: 0.728, y: 0.273, width: 0.21, height: 0.022 }, { maxLines: 1, mandatory: true });

  addText('p3_infAddr_en', 3, '39b. Informant Address (English)', 'Additional Details', infAddrVal, { x: 0.478, y: 0.316, width: 0.22, height: 0.044 }, { source: infSrc, maxLines: 3, fontSize: 8.5 });
  addPunjabi('p3_infAddr_pa', 3, '39b. Informant Address (Punjabi)', 'Additional Details', infAddrVal, { x: 0.728, y: 0.316, width: 0.21, height: 0.044 }, { maxLines: 3, fontSize: 8.5 });

  // 40. NAC Table (up to 4 rows)
  const nacRowYs = [0.422, 0.444, 0.466, 0.488];
  data.nacEntries.slice(0, 4).forEach((nac, idx) => {
    const y = nacRowYs[idx];
    addText(`p3_nac_${idx + 1}_no`, 3, `40. NAC #${idx + 1} Certificate No`, 'NAC Details', nac.certificateNo, { x: 0.125, y, width: 0.24, height: 0.018 }, { fontSize: 8.5 });
    addText(`p3_nac_${idx + 1}_issue`, 3, `40. NAC #${idx + 1} Issue Date`, 'NAC Details', formatDisplayDate(nac.issueDate), { x: 0.400, y, width: 0.21, height: 0.018 }, { fontSize: 8.5 });
    addText(`p3_nac_${idx + 1}_from`, 3, `40. NAC #${idx + 1} From Date`, 'NAC Details', formatDisplayDate(nac.fromDate), { x: 0.655, y, width: 0.13, height: 0.018 }, { fontSize: 8.5 });
    addText(`p3_nac_${idx + 1}_to`, 3, `40. NAC #${idx + 1} To Date`, 'NAC Details', formatDisplayDate(nac.toDate), { x: 0.805, y, width: 0.13, height: 0.018 }, { fontSize: 8.5 });
  });

  addText('p3_blockOffice', 3, '41. Block Office', 'Additional Details', data.blockOffice, { x: 0.445, y: 0.522, width: 0.49, height: 0.030 }, { maxLines: 2, fontSize: 8.5 });

  // Part 3 Checklist on Page 3
  addCheck('p3_doc_w1_1', 3, 'Doc (<=1yr): ID cum Residence Proof', 'Checklist', data.attachedDocuments.withinOneYear.idResidenceProof, 0.90, 0.674);
  addCheck('p3_doc_w1_2', 3, 'Doc (<=1yr): Affidavit', 'Checklist', data.attachedDocuments.withinOneYear.affidavit, 0.90, 0.705);
  addCheck('p3_doc_w1_3', 3, 'Doc (<=1yr): NAC', 'Checklist', data.attachedDocuments.withinOneYear.nac, 0.90, 0.730);
  addCheck('p3_doc_w1_4', 3, 'Doc (<=1yr): Proof of birth', 'Checklist', data.attachedDocuments.withinOneYear.birthProof, 0.90, 0.757);
  addCheck('p3_doc_w1_5', 3, 'Doc (<=1yr): Two witnesses', 'Checklist', data.attachedDocuments.withinOneYear.twoWitnesses, 0.90, 0.785);

  addCheck('p3_doc_a1_1', 3, 'Doc (>1yr): ID cum Residence Proof', 'Checklist', data.attachedDocuments.afterOneYear.idResidenceProof, 0.90, 0.845);
  addCheck('p3_doc_a1_2', 3, 'Doc (>1yr): Self-declaration', 'Checklist', data.attachedDocuments.afterOneYear.selfDeclaration, 0.90, 0.868);

  // ==================== PAGE 4 ====================
  addCheck('p4_doc_a1_3', 4, 'Doc (>1yr): Two witnesses', 'Checklist', data.attachedDocuments.afterOneYear.twoWitnesses, 0.90, 0.118);
  addCheck('p4_doc_a1_4', 4, 'Doc (>1yr): 3-year NAC', 'Checklist', data.attachedDocuments.afterOneYear.threeYearNac, 0.90, 0.165);
  addCheck('p4_doc_a1_5', 4, 'Doc (>1yr): Proof of birth', 'Checklist', data.attachedDocuments.afterOneYear.birthProof, 0.90, 0.230);
  addCheck('p4_doc_a1_6', 4, 'Doc (>1yr): Sibling proof', 'Checklist', data.attachedDocuments.afterOneYear.siblingProof, 0.90, 0.295);

  addText('p4_declarationDate', 4, 'Declaration Date', 'Declaration', formatDisplayDate(data.declarationDate), { x: 0.150, y: 0.597, width: 0.20, height: 0.018 });

  // ==================== PAGE 5 (Witnesses) ====================
  const w1Text = [data.witness1.name, data.witness1.designation].filter(Boolean).join(', ');
  const w2Text = [data.witness2.name, data.witness2.designation].filter(Boolean).join(', ');
  addPunjabi('p5_witness1_name', 5, 'Witness 1 Name (Punjabi)', 'Witnesses', w1Text, { x: 0.115, y: 0.228, width: 0.45, height: 0.018 }, { maxLines: 1, fontSize: 9 });
  addPunjabi('p5_witness1_area', 5, 'Witness 1 Area/Dept (Punjabi)', 'Witnesses', data.witness1.areaOrDepartment, { x: 0.095, y: 0.258, width: 0.50, height: 0.018 }, { maxLines: 1, fontSize: 9 });

  addPunjabi('p5_witness2_name', 5, 'Witness 2 Name (Punjabi)', 'Witnesses', w2Text, { x: 0.115, y: 0.328, width: 0.45, height: 0.018 }, { maxLines: 1, fontSize: 9 });
  addPunjabi('p5_witness2_area', 5, 'Witness 2 Area/Dept (Punjabi)', 'Witnesses', data.witness2.areaOrDepartment, { x: 0.095, y: 0.358, width: 0.50, height: 0.018 }, { maxLines: 1, fontSize: 9 });

  // Witness paragraph auto-mapped details (in Punjabi)
  addPunjabi('p5_para_father', 5, 'Witness Para: Father Name', 'Witnesses', data.childFatherName, { x: 0.130, y: 0.422, width: 0.31, height: 0.018 }, { maxLines: 1, fontSize: 9 });
  addPunjabi('p5_para_grandfather', 5, 'Witness Para: Grandfather Name', 'Witnesses', data.childGrandfatherName, { x: 0.490, y: 0.422, width: 0.43, height: 0.018 }, { maxLines: 1, fontSize: 9 });
  addPunjabi('p5_para_address', 5, 'Witness Para: Parents Address', 'Witnesses', parentsPermVal, { x: 0.095, y: 0.447, width: 0.56, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
  addPunjabi('p5_para_mother', 5, 'Witness Para: Mother Name', 'Witnesses', data.childMotherName, { x: 0.305, y: 0.478, width: 0.24, height: 0.018 }, { maxLines: 1, fontSize: 9 });
  addText('p5_para_dob', 5, 'Witness Para: Child DOB', 'Witnesses', formatDisplayDate(data.childDob), { x: 0.595, y: 0.478, width: 0.12, height: 0.018 }, { source: 'auto-mapped', fontSize: 8.5 });

  const birthplaceSummary =
    data.placeOfBirthType === 'Govt. hospital' || data.placeOfBirthType === 'Private Hospital'
      ? data.institutionNameAndAddress
      : data.homeOrOtherBirthAddress;
  addPunjabi('p5_para_birthplace', 5, 'Witness Para: Place of Birth', 'Witnesses', birthplaceSummary, { x: 0.785, y: 0.472, width: 0.16, height: 0.028 }, { maxLines: 2, fontSize: 7.5 });
  addPunjabi('p5_para_childName', 5, 'Witness Para: Child Name', 'Witnesses', data.childName, { x: 0.240, y: 0.556, width: 0.32, height: 0.018 }, { maxLines: 1, fontSize: 9 });

  // ==================== PAGE 6 & 7 (Self-Declaration) ====================
  const patVillage = data.selfDeclPaternalVillage || data.applicantPermanentVillage;
  const patTehDist = data.selfDeclPaternalTehsilDistrict || [data.applicantPermanentTehsil, data.applicantPermanentDistrict].filter(Boolean).join(', ');
  const matVillage = data.selfDeclMaternalVillage;
  const matTehDist = data.selfDeclMaternalTehsilDistrict;
  const afterOneYear = isRegistrationAfterOneYear(data.childDob, data.declarationDate);
  if (data.includeSelfDeclaration || afterOneYear) {
    addPunjabi('p6_decl_name', 6, 'Self-Decl: Declarant Name', 'Self-Declaration', data.applicantName, { x: 0.085, y: 0.151, width: 0.34, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    addText('p6_decl_age', 6, 'Self-Decl: Age', 'Self-Declaration', computedAppAge, { x: 0.485, y: 0.151, width: 0.12, height: 0.018 }, { source: 'auto-mapped', fontSize: 9 });
    addPunjabi('p6_decl_father', 6, 'Self-Decl: Father/Husband Name', 'Self-Declaration', data.applicantFatherName, { x: 0.065, y: 0.178, width: 0.31, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    addPunjabi('p6_decl_addr', 6, 'Self-Decl: Address', 'Self-Declaration', corrAddress, { x: 0.420, y: 0.176, width: 0.28, height: 0.026 }, { maxLines: 2, fontSize: 7.5 });
    addPunjabi('p6_decl_dist', 6, 'Self-Decl: District', 'Self-Declaration', corrDistrict, { x: 0.065, y: 0.205, width: 0.26, height: 0.018 }, { maxLines: 1, fontSize: 9 });

    // Item 1
    addPunjabi('p6_i1_mother', 6, 'Self-Decl #1: Mother Name', 'Self-Declaration', data.childMotherName, { x: 0.215, y: 0.268, width: 0.26, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    addPunjabi('p6_i1_father', 6, 'Self-Decl #1: Father Name', 'Self-Declaration', data.childFatherName, { x: 0.585, y: 0.268, width: 0.24, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    addText('p6_i1_dob', 6, 'Self-Decl #1: Child DOB', 'Self-Declaration', formatDisplayDate(data.childDob), { x: 0.105, y: 0.295, width: 0.26, height: 0.018 }, { source: 'auto-mapped', fontSize: 9 });
    addPunjabi('p6_i1_child', 6, 'Self-Decl #1: Child Name', 'Self-Declaration', data.childName, { x: 0.580, y: 0.295, width: 0.25, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    addPunjabi('p6_i1_place', 6, 'Self-Decl #1: Birthplace', 'Self-Declaration', birthplaceSummary, { x: 0.105, y: 0.321, width: 0.25, height: 0.024 }, { maxLines: 2, fontSize: 7.5 });

    // Item 2 (Dai / Midwife for home birth)
    if (data.placeOfBirthType === 'Home' && data.selfDeclDaiName.trim()) {
      addPunjabi('p6_i2_dai', 6, 'Self-Decl #2: Dai/Midwife Name', 'Self-Declaration', data.selfDeclDaiName, { x: 0.310, y: 0.402, width: 0.24, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    }

    // Item 4 (Paternal & Maternal Villages)
    addPunjabi('p6_i4_patVillage', 6, 'Self-Decl #4: Paternal Village', 'Self-Declaration', patVillage, { x: 0.475, y: 0.522, width: 0.18, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    addPunjabi('p6_i4_patTehDist', 6, 'Self-Decl #4: Paternal Tehsil/District', 'Self-Declaration', patTehDist, { x: 0.155, y: 0.552, width: 0.25, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    addPunjabi('p6_i4_matVillage', 6, 'Self-Decl #4: Maternal Village', 'Self-Declaration', matVillage, { x: 0.635, y: 0.552, width: 0.20, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    addPunjabi('p6_i4_matTehDist', 6, 'Self-Decl #4: Maternal Tehsil/District', 'Self-Declaration', matTehDist, { x: 0.115, y: 0.582, width: 0.18, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });

    // Item 8 (Total live children + up to 3 rows; auto-populate row 1 with beneficiary if empty)
    const totalLive = data.selfDeclTotalLiveChildren || (data.childName.trim() ? '1' : '');
    addText('p6_i8_total', 6, 'Self-Decl #8: Total Live Children', 'Self-Declaration', totalLive, { x: 0.340, y: 0.718, width: 0.12, height: 0.018 }, { source: data.selfDeclTotalLiveChildren ? 'user' : 'auto-mapped', fontSize: 9 });
    const effectiveSiblings =
      data.selfDeclSiblings.some((s) => s.name.trim() || s.dob.trim())
        ? data.selfDeclSiblings
        : data.childName.trim()
        ? [{ birthOrder: data.birthOrder || '1', name: data.childName, gender: data.childGender, dob: data.childDob }]
        : [];
    const sibRowYs = [0.822, 0.848, 0.874];
    effectiveSiblings.slice(0, 3).forEach((sib, idx) => {
      const y = sibRowYs[idx];
      if (!sib.name.trim() && !sib.dob.trim()) return;
      addText(`p6_sib_${idx + 1}_order`, 6, `Sibling #${idx + 1} Order`, 'Self-Declaration', sib.birthOrder, { x: 0.105, y, width: 0.08, height: 0.018 }, { fontSize: 8.5 });
      addPunjabi(`p6_sib_${idx + 1}_name`, 6, `Sibling #${idx + 1} Name`, 'Self-Declaration', sib.name, { x: 0.210, y, width: 0.20, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
      const sibGenderPa = sib.gender === 'Male' ? 'ਲੜਕਾ' : sib.gender === 'Female' ? 'ਲੜਕੀ' : sib.gender;
      addPunjabi(`p6_sib_${idx + 1}_gender`, 6, `Sibling #${idx + 1} Gender`, 'Self-Declaration', sibGenderPa, { x: 0.440, y, width: 0.15, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
      addText(`p6_sib_${idx + 1}_dob`, 6, `Sibling #${idx + 1} DOB`, 'Self-Declaration', formatDisplayDate(sib.dob), { x: 0.680, y, width: 0.15, height: 0.018 }, { fontSize: 8.5 });
    });

    // Page 7
    addPunjabi('p7_i10_purpose', 7, 'Self-Decl #10: Purpose', 'Self-Declaration', data.selfDeclPurpose, { x: 0.355, y: 0.108, width: 0.24, height: 0.018 }, { maxLines: 1, fontSize: 9 });
    addText('p7_date_1', 7, 'Self-Decl Date 1', 'Self-Declaration', formatDisplayDate(data.declarationDate), { x: 0.135, y: 0.394, width: 0.20, height: 0.018 }, { source: 'auto-mapped', fontSize: 9 });
    addText('p7_date_2', 7, 'Self-Decl Date 2', 'Self-Declaration', formatDisplayDate(data.declarationDate), { x: 0.135, y: 0.610, width: 0.20, height: 0.018 }, { source: 'auto-mapped', fontSize: 9 });
  }

  // ==================== PAGES 8–11 (11-Page Annexures) ====================
  if (includeAnnexures) {
    // Page 8: Dai Certificate
    addPunjabi('p8_childName', 8, 'Dai Cert: Child Name', 'Page 8 - Dai Certificate', data.childName, { x: 0.525, y: 0.158, width: 0.24, height: 0.020 }, { maxLines: 1 });
    addText('p8_dob', 8, 'Dai Cert: DOB', 'Page 8 - Dai Certificate', formatDisplayDate(data.childDob), { x: 0.105, y: 0.194, width: 0.18, height: 0.020 }, { source: 'auto-mapped' });
    addPunjabi('p8_mother', 8, 'Dai Cert: Mother Name', 'Page 8 - Dai Certificate', data.childMotherName, { x: 0.485, y: 0.194, width: 0.40, height: 0.020 }, { maxLines: 1 });
    addPunjabi('p8_father', 8, 'Dai Cert: Father Name', 'Page 8 - Dai Certificate', data.childFatherName, { x: 0.105, y: 0.230, width: 0.32, height: 0.020 }, { maxLines: 1 });
    addPunjabi('p8_daiName', 8, 'Dai Cert (Tasdeek): Dai Name', 'Page 8 - Dai Certificate', data.selfDeclDaiName, { x: 0.530, y: 0.580, width: 0.22, height: 0.020 }, { maxLines: 1 });
    addPunjabi('p8_daiHusband', 8, 'Dai Cert (Tasdeek): Husband Name', 'Page 8 - Dai Certificate', data.daiHusbandName, { x: 0.105, y: 0.616, width: 0.19, height: 0.020 }, { maxLines: 1 });
    addPunjabi('p8_daiVillage', 8, 'Dai Cert (Tasdeek): Village', 'Page 8 - Dai Certificate', data.daiVillage, { x: 0.455, y: 0.616, width: 0.42, height: 0.020 }, { maxLines: 1 });

    // Page 9: Dai Self-Declaration
    addPunjabi('p9_daiName', 9, 'Dai Decl: Dai Name', 'Page 9 - Dai Declaration', data.selfDeclDaiName, { x: 0.145, y: 0.171, width: 0.20, height: 0.018 }, { maxLines: 1 });
    addText('p9_daiAge', 9, 'Dai Decl: Age', 'Page 9 - Dai Declaration', data.daiAge, { x: 0.410, y: 0.171, width: 0.07, height: 0.018 });
    addPunjabi('p9_daiHusband', 9, 'Dai Decl: Husband Name', 'Page 9 - Dai Declaration', data.daiHusbandName, { x: 0.735, y: 0.171, width: 0.18, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p9_daiVillage', 9, 'Dai Decl: Village', 'Page 9 - Dai Declaration', data.daiVillage, { x: 0.210, y: 0.202, width: 0.38, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p9_childName', 9, 'Dai Decl #1: Child Name', 'Page 9 - Dai Declaration', data.childName, { x: 0.390, y: 0.264, width: 0.20, height: 0.018 }, { maxLines: 1 });
    addText('p9_dob', 9, 'Dai Decl #1: DOB', 'Page 9 - Dai Declaration', formatDisplayDate(data.childDob), { x: 0.265, y: 0.294, width: 0.14, height: 0.018 }, { source: 'auto-mapped' });
    addPunjabi('p9_mother', 9, 'Dai Decl #1: Mother Name', 'Page 9 - Dai Declaration', data.childMotherName, { x: 0.550, y: 0.294, width: 0.20, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p9_father', 9, 'Dai Decl #1: Father Name', 'Page 9 - Dai Declaration', data.childFatherName, { x: 0.265, y: 0.324, width: 0.24, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p9_parentsVillage', 9, 'Dai Decl #1: Village', 'Page 9 - Dai Declaration', data.selfDeclPaternalVillage || data.applicantPermanentVillage, { x: 0.630, y: 0.324, width: 0.20, height: 0.018 }, { maxLines: 1 });

    // Page 10: Nanke Self-Declaration
    addPunjabi('p10_declName', 10, 'Nanke Decl: Declarant Name', 'Page 10 - Nanke Declaration', data.nankeDeclarantName, { x: 0.130, y: 0.158, width: 0.33, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_declParent', 10, 'Nanke Decl: Father/Husband', 'Page 10 - Nanke Declaration', data.nankeFatherOrHusbandName, { x: 0.615, y: 0.158, width: 0.30, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_declAddr', 10, 'Nanke Decl: Address', 'Page 10 - Nanke Declaration', data.nankeAddress, { x: 0.155, y: 0.186, width: 0.72, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_mother', 10, 'Nanke Decl #1: Mother Name', 'Page 10 - Nanke Declaration', data.childMotherName, { x: 0.440, y: 0.252, width: 0.20, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_father', 10, 'Nanke Decl #1: Father Name', 'Page 10 - Nanke Declaration', data.childFatherName, { x: 0.720, y: 0.252, width: 0.20, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_parentsAddr', 10, 'Nanke Decl #1: Parents Address', 'Page 10 - Nanke Declaration', parentsPermVal, { x: 0.210, y: 0.278, width: 0.68, height: 0.018 }, { maxLines: 1 });
    addText('p10_dob', 10, 'Nanke Decl #1: DOB', 'Page 10 - Nanke Declaration', formatDisplayDate(data.childDob), { x: 0.315, y: 0.304, width: 0.14, height: 0.018 }, { source: 'auto-mapped' });
    addPunjabi('p10_paternalVillage', 10, 'Nanke Decl #1: Paternal Village', 'Page 10 - Nanke Declaration', patVillage, { x: 0.675, y: 0.304, width: 0.22, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_childName', 10, 'Nanke Decl #1: Child Name', 'Page 10 - Nanke Declaration', data.childName, { x: 0.735, y: 0.330, width: 0.18, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_maternalVillage', 10, 'Nanke Decl #4: Maternal Village', 'Page 10 - Nanke Declaration', matVillage, { x: 0.155, y: 0.456, width: 0.30, height: 0.018 }, { maxLines: 1 });
    addPunjabi('p10_childName2', 10, 'Nanke Decl #5: Child Name', 'Page 10 - Nanke Declaration', data.childName, { x: 0.390, y: 0.538, width: 0.24, height: 0.018 }, { maxLines: 1 });

    // Page 11: DPH-361 Statistical & Legal Birth Report
    addText('p11_dob', 11, 'DPH-361 #1: DOB', 'Page 11 - DPH-361', formatDisplayDate(data.childDob), { x: 0.175, y: 0.168, width: 0.14, height: 0.018 }, { source: 'auto-mapped', fontSize: 8 });
    const genderPa = data.childGender === 'Male' ? 'ਲੜਕਾ' : data.childGender === 'Female' ? 'ਲੜਕੀ' : data.childGender;
    addPunjabi('p11_gender', 11, 'DPH-361 #2: Gender', 'Page 11 - DPH-361', genderPa, { x: 0.125, y: 0.222, width: 0.11, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    addPunjabi('p11_childName', 11, 'DPH-361 #3: Child Name', 'Page 11 - DPH-361', data.childName, { x: 0.165, y: 0.268, width: 0.15, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    addPunjabi('p11_father', 11, 'DPH-361 #4a: Father Name', 'Page 11 - DPH-361', data.childFatherName, { x: 0.175, y: 0.316, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    addPunjabi('p11_grandfather', 11, 'DPH-361 #4b: Grandfather Name', 'Page 11 - DPH-361', data.childGrandfatherName, { x: 0.165, y: 0.362, width: 0.15, height: 0.018 }, { maxLines: 1, fontSize: 8.5 });
    const motherWithAge = [data.childMotherName, data.motherAgeAtBirth].filter(Boolean).join(', ');
    addPunjabi('p11_mother', 11, 'DPH-361 #5: Mother Name & Age', 'Page 11 - DPH-361', motherWithAge, { x: 0.205, y: 0.388, width: 0.12, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_birthplace', 11, 'DPH-361 #6.1: Institution/Place', 'Page 11 - DPH-361', data.institutionNameAndAddress, { x: 0.210, y: 0.495, width: 0.12, height: 0.022 }, { maxLines: 2, fontSize: 7.5 });
    addPunjabi('p11_homeAddr', 11, 'DPH-361 #6.2: Home Address', 'Page 11 - DPH-361', data.homeOrOtherBirthAddress, { x: 0.155, y: 0.535, width: 0.17, height: 0.020 }, { maxLines: 2, fontSize: 7.5 });
    addText('p11_birthOrder', 11, 'DPH-361 #6.3: Birth Order', 'Page 11 - DPH-361', data.birthOrder, { x: 0.230, y: 0.575, width: 0.08, height: 0.016 }, { source: 'auto-mapped', fontSize: 8.5 });
    addPunjabi('p11_parentsBirth', 11, 'DPH-361 #7a: Address at Birth', 'Page 11 - DPH-361', data.parentsAddressAtBirth, { x: 0.245, y: 0.608, width: 0.08, height: 0.022 }, { maxLines: 2, fontSize: 7 });
    addPunjabi('p11_parentsPerm', 11, 'DPH-361 #7b: Permanent Address', 'Page 11 - DPH-361', parentsPermVal, { x: 0.205, y: 0.658, width: 0.12, height: 0.022 }, { maxLines: 2, fontSize: 7.5 });
    addPunjabi('p11_infName', 11, 'DPH-361 #8: Informant Name', 'Page 11 - DPH-361', infNameVal, { x: 0.185, y: 0.702, width: 0.14, height: 0.016 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_infAddr', 11, 'DPH-361 #8: Informant Address', 'Page 11 - DPH-361', infAddrVal, { x: 0.115, y: 0.725, width: 0.21, height: 0.022 }, { maxLines: 2, fontSize: 7.5 });
    addText('p11_date', 11, 'DPH-361 Date', 'Page 11 - DPH-361', formatDisplayDate(data.declarationDate), { x: 0.095, y: 0.870, width: 0.10, height: 0.016 }, { source: 'auto-mapped', fontSize: 8 });

    addPunjabi('p11_resPlace', 11, 'DPH-361 #9a: Mother Residence', 'Page 11 - DPH-361', data.applicantPermanentVillage || data.registrationDistrict, { x: 0.495, y: 0.285, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_resDist', 11, 'DPH-361 #9c: District', 'Page 11 - DPH-361', data.registrationDistrict, { x: 0.495, y: 0.388, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_resState', 11, 'DPH-361 #9d: State', 'Page 11 - DPH-361', data.applicantPermanentState, { x: 0.495, y: 0.418, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_fatherEdu', 11, 'DPH-361 #11: Father Education', 'Page 11 - DPH-361', data.fatherEducation, { x: 0.460, y: 0.630, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_motherEdu', 11, 'DPH-361 #12: Mother Education', 'Page 11 - DPH-361', data.motherEducation, { x: 0.460, y: 0.735, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addPunjabi('p11_fatherOcc', 11, 'DPH-361 #13: Father Occupation', 'Page 11 - DPH-361', data.fatherOccupation, { x: 0.460, y: 0.840, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });

    addPunjabi('p11_motherOcc', 11, 'DPH-361 #14: Mother Occupation', 'Page 11 - DPH-361', data.motherOccupation, { x: 0.790, y: 0.205, width: 0.14, height: 0.018 }, { maxLines: 1, fontSize: 8 });
    addText('p11_motherMarriageAge', 11, 'DPH-361 #15: Mother Age at Marriage', 'Page 11 - DPH-361', data.motherAgeAtMarriage, { x: 0.850, y: 0.252, width: 0.08, height: 0.016 }, { fontSize: 8.5 });
    addText('p11_motherBirthAge', 11, 'DPH-361 #16: Mother Age at Birth', 'Page 11 - DPH-361', data.motherAgeAtBirth, { x: 0.850, y: 0.348, width: 0.08, height: 0.016 }, { source: 'auto-mapped', fontSize: 8.5 });
    addText('p11_totalLive', 11, 'DPH-361 #17: Total Live Children', 'Page 11 - DPH-361', data.selfDeclTotalLiveChildren, { x: 0.780, y: 0.432, width: 0.10, height: 0.016 }, { source: 'auto-mapped', fontSize: 8.5 });
    addText('p11_weight', 11, 'DPH-361 #20: Birth Weight (kg)', 'Page 11 - DPH-361', data.birthWeightKg, { x: 0.850, y: 0.775, width: 0.08, height: 0.018 }, { fontSize: 8.5 });
    addText('p11_pregWeeks', 11, 'DPH-361 #21: Pregnancy Weeks', 'Page 11 - DPH-361', data.pregnancyDurationWeeks, { x: 0.835, y: 0.822, width: 0.09, height: 0.018 }, { fontSize: 8.5 });
  }

  return fields;
}
