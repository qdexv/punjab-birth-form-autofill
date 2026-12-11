import type {
  BirthFormData,
  FieldValueSource,
  MappedPdfField,
  MissingFieldWarning,
} from '../types/form';
import { calculateAgeYears, formatDisplayDate, shouldShowSpouse } from './formMapper';
import { toPunjabi } from './punjabiTransliterator';

export function validateIssuanceMandatoryFields(data: BirthFormData): MissingFieldWarning[] {
  const missing: MissingFieldWarning[] = [];
  const check = (cond: boolean, id: string, label: string, section: string, page: number) => {
    if (cond) missing.push({ id, label, section, page });
  };

  // Page 1
  check(!data.applicantName.trim(), 'applicantName', 'Applicant Full Name', 'Part 1 - Applicant', 1);
  check(!data.applicantFatherName.trim(), 'applicantFatherName', "Applicant Father's Name", 'Part 1 - Applicant', 1);
  check(!data.applicantMotherName.trim(), 'applicantMotherName', "Applicant Mother's Name", 'Part 1 - Applicant', 1);
  check(!data.applicantDob.trim(), 'applicantDob', 'Applicant Date of Birth', 'Part 1 - Applicant', 1);
  check(!data.applicantGender, 'applicantGender', 'Applicant Gender', 'Part 1 - Applicant', 1);
  check(!data.applicantMaritalStatus, 'applicantMaritalStatus', 'Applicant Marital Status', 'Part 1 - Applicant', 1);
  check(!data.applicantMobile.trim(), 'applicantMobile', 'Contact Number', 'Part 1 - Applicant', 1);
  check(!data.applicantRegion, 'applicantRegion', 'Applicant Region', 'Part 1 - Applicant', 1);
  check(!data.applicantPermanentAddress.trim(), 'applicantPermanentAddress', 'Permanent Address', 'Part 1 - Applicant', 1);
  check(!data.applicantPermanentPin.trim(), 'applicantPermanentPin', 'Permanent PIN Code', 'Part 1 - Applicant', 1);
  check(!data.applicantPermanentTehsil.trim(), 'applicantPermanentTehsil', 'Permanent Tehsil', 'Part 1 - Applicant', 1);
  check(!data.applicantPermanentDistrict.trim(), 'applicantPermanentDistrict', 'Permanent District', 'Part 1 - Applicant', 1);
  check(!data.relationWithBeneficiary, 'relationWithBeneficiary', 'Relation with Beneficiary', 'Part 2 - Service', 1);

  // Page 2
  check(!data.childName.trim(), 'childName', 'Name of Beneficiary', 'Beneficiary Details', 2);
  check(!data.childFatherName.trim(), 'childFatherName', "Beneficiary Father's Name", 'Beneficiary Details', 2);
  check(!data.childMotherName.trim(), 'childMotherName', "Beneficiary Mother's Name", 'Beneficiary Details', 2);
  check(!data.childGender, 'childGender', 'Beneficiary Gender', 'Beneficiary Details', 2);
  check(!data.childMaritalStatus, 'childMaritalStatus', 'Beneficiary Marital Status', 'Beneficiary Details', 2);
  check(!data.childDob.trim(), 'childDob', 'Date of Birth', 'Beneficiary Details', 2);
  check(!data.parentsAddressAtBirth.trim(), 'parentsAddressAtBirth', 'Parents Address at Birth', 'Beneficiary Details', 2);
  check(!data.isBirthCertAvailable, 'isBirthCertAvailable', 'Is Birth Certificate Available (Yes/No)', 'Birth Certificate / NAC', 2);
  check(!data.placeOfBirthType, 'placeOfBirthType', 'Place of Birth', 'Place of Birth Details', 2);
  check(!data.registrationDistrict.trim(), 'registrationDistrict', 'Birth District', 'Place of Birth Details', 2);
  check(!data.registrationRegion, 'registrationRegion', 'Birth Region (Urban/Rural)', 'Place of Birth Details', 2);

  return missing;
}

export function buildIssuancePdfFields(
  data: BirthFormData,
  punjabiOverrides: Record<string, string> = {},
  aiTranslatedFields: Record<string, string> = {}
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
      fontSize: opts?.fontSize ?? 8.5,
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
      fontSize: opts?.fontSize ?? 9,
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
    y: number
  ) => {
    fields.push({
      id,
      page,
      label,
      section,
      kind: 'checkbox',
      value: checked ? '✓' : '',
      checked,
      source: 'user',
      box: { x, y, width: 0.018, height: 0.016 },
    });
  };

  // ==================== PAGE 1 ====================
  addText('i1_appName', 1, '1. Applicant Name', 'Part 1 - Applicant', data.applicantName, { x: 0.348, y: 0.314, width: 0.43, height: 0.015 }, { mandatory: true });
  addText('i1_appFather', 1, '2. Father Name', 'Part 1 - Applicant', data.applicantFatherName, { x: 0.348, y: 0.331, width: 0.43, height: 0.015 }, { mandatory: true });
  addText('i1_appMother', 1, "3. Mother's Name", 'Part 1 - Applicant', data.applicantMotherName, { x: 0.348, y: 0.348, width: 0.43, height: 0.015 }, { mandatory: true });
  addText('i1_appDob', 1, '4. Date of Birth', 'Part 1 - Applicant', formatDisplayDate(data.applicantDob), { x: 0.348, y: 0.365, width: 0.20, height: 0.015 }, { mandatory: true });

  const computedAge = data.applicantAge.trim() || calculateAgeYears(data.applicantDob, data.declarationDate);
  addText('i1_appAge', 1, '4. Age', 'Part 1 - Applicant', computedAge, { x: 0.618, y: 0.365, width: 0.16, height: 0.015 }, {
    source: data.applicantAge.trim() ? 'user' : 'auto-mapped',
  });

  addCheck('i1_gender_m', 1, '5. Gender: Male', 'Part 1 - Applicant', data.applicantGender === 'Male', 0.415, 0.381);
  addCheck('i1_gender_f', 1, '5. Gender: Female', 'Part 1 - Applicant', data.applicantGender === 'Female', 0.525, 0.381);
  addCheck('i1_gender_t', 1, '5. Gender: Transgender', 'Part 1 - Applicant', data.applicantGender === 'Transgender', 0.680, 0.381);

  addCheck('i1_ms_m', 1, '6. Marital: Married', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Married', 0.410, 0.398);
  addCheck('i1_ms_u', 1, '6. Marital: Unmarried', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Unmarried', 0.548, 0.398);
  addCheck('i1_ms_d', 1, '6. Marital: Divorced', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Divorced', 0.643, 0.398);
  addCheck('i1_ms_s', 1, '6. Marital: Separated', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Separated', 0.790, 0.398);
  addCheck('i1_ms_w', 1, '6. Marital: Widowed', 'Part 1 - Applicant', data.applicantMaritalStatus === 'Widowed', 0.902, 0.398);

  if (shouldShowSpouse(data.applicantMaritalStatus)) {
    addText('i1_spouse', 1, '7. Spouse Name', 'Part 1 - Applicant', data.applicantSpouseName, { x: 0.576, y: 0.417, width: 0.36, height: 0.015 });
  }

  addText('i1_mobile', 1, '8. Contact Number', 'Part 1 - Applicant', data.applicantMobile, { x: 0.348, y: 0.434, width: 0.21, height: 0.015 }, { mandatory: true });
  addText('i1_email', 1, '8. Email ID', 'Part 1 - Applicant', data.applicantEmail, { x: 0.640, y: 0.434, width: 0.30, height: 0.015 });

  addCheck('i1_reg_r', 1, '9. Region: Rural', 'Part 1 - Applicant', data.applicantRegion === 'Rural', 0.422, 0.449);
  addCheck('i1_reg_u', 1, '9. Region: Urban', 'Part 1 - Applicant', data.applicantRegion === 'Urban', 0.658, 0.449);

  addText('i1_permAddr', 1, '10. Permanent Address', 'Part 1 - Applicant', data.applicantPermanentAddress, { x: 0.348, y: 0.471, width: 0.58, height: 0.028 }, { maxLines: 2, fontSize: 8, mandatory: true });
  addText('i1_permPin', 1, '11. PIN Code', 'Part 1 - Applicant', data.applicantPermanentPin, { x: 0.205, y: 0.503, width: 0.13, height: 0.015 }, { mandatory: true });
  addText('i1_permTehsil', 1, '12. Sub District/Tehsil', 'Part 1 - Applicant', data.applicantPermanentTehsil, { x: 0.580, y: 0.503, width: 0.35, height: 0.015 }, { mandatory: true });
  addText('i1_permDist', 1, '13. District', 'Part 1 - Applicant', data.applicantPermanentDistrict, { x: 0.205, y: 0.519, width: 0.13, height: 0.015 }, { mandatory: true });
  addText('i1_permState', 1, '14. State', 'Part 1 - Applicant', data.applicantPermanentState, { x: 0.580, y: 0.519, width: 0.35, height: 0.015 }, { mandatory: true });
  if (data.applicantRegion === 'Rural') {
    addText('i1_permVillage', 1, '15. Village (Rural)', 'Part 1 - Applicant', data.applicantPermanentVillage, { x: 0.348, y: 0.535, width: 0.58, height: 0.015 });
  }

  addCheck('i1_corrSame', 1, 'Correspondence same as permanent', 'Part 1 - Applicant', data.correspondenceSameAsPermanent, 0.296, 0.550);

  const corrSrc: FieldValueSource = data.correspondenceSameAsPermanent ? 'auto-mapped' : 'user';
  const corrAddress = data.correspondenceSameAsPermanent ? data.applicantPermanentAddress : data.applicantCorrespondenceAddress;
  const corrPin = data.correspondenceSameAsPermanent ? data.applicantPermanentPin : data.applicantCorrespondencePin;
  const corrTehsil = data.correspondenceSameAsPermanent ? data.applicantPermanentTehsil : data.applicantCorrespondenceTehsil;
  const corrDistrict = data.correspondenceSameAsPermanent ? data.applicantPermanentDistrict : data.applicantCorrespondenceDistrict;
  const corrState = data.correspondenceSameAsPermanent ? data.applicantPermanentState : data.applicantCorrespondenceState;
  const corrVillage = data.correspondenceSameAsPermanent ? data.applicantPermanentVillage : data.applicantCorrespondenceVillage;

  addText('i1_corrAddr', 1, '16. Correspondence Address', 'Part 1 - Applicant', corrAddress, { x: 0.348, y: 0.573, width: 0.58, height: 0.028 }, { source: corrSrc, maxLines: 2, fontSize: 8, mandatory: true });
  addText('i1_corrPin', 1, '17. Correspondence PIN', 'Part 1 - Applicant', corrPin, { x: 0.205, y: 0.605, width: 0.13, height: 0.015 }, { source: corrSrc });
  addText('i1_corrTehsil', 1, '18. Correspondence Tehsil', 'Part 1 - Applicant', corrTehsil, { x: 0.580, y: 0.605, width: 0.35, height: 0.015 }, { source: corrSrc });
  addText('i1_corrDist', 1, '19. Correspondence District', 'Part 1 - Applicant', corrDistrict, { x: 0.205, y: 0.621, width: 0.13, height: 0.015 }, { source: corrSrc });
  addText('i1_corrState', 1, '20. Correspondence State', 'Part 1 - Applicant', corrState, { x: 0.580, y: 0.621, width: 0.35, height: 0.015 }, { source: corrSrc });
  if (data.applicantRegion === 'Rural') {
    addText('i1_corrVillage', 1, '21. Correspondence Village', 'Part 1 - Applicant', corrVillage, { x: 0.348, y: 0.638, width: 0.58, height: 0.015 }, { source: corrSrc });
  }

  // Part 2 (Page 1 bottom)
  const relText =
    data.relationWithBeneficiary === 'Self'
      ? 'Self / ਖੁਦ'
      : data.relationOtherText;
  addText('i1_rel', 1, '22. Relation with Beneficiary', 'Part 2 - Service', relText, { x: 0.492, y: 0.728, width: 0.24, height: 0.020 }, { mandatory: true });
  addPunjabi('i1_appName_pa', 1, '23. Applicant Name (Punjabi Only)', 'Part 2 - Service', data.applicantName, { x: 0.492, y: 0.756, width: 0.24, height: 0.020 }, { maxLines: 1, mandatory: true });
  addPunjabi('i1_appFather_pa', 1, '24. Father Name (Punjabi Only)', 'Part 2 - Service', data.applicantFatherName, { x: 0.492, y: 0.780, width: 0.24, height: 0.020 }, { maxLines: 1, mandatory: true });
  addPunjabi('i1_appMother_pa', 1, '25. Mother Name (Punjabi Only)', 'Part 2 - Service', data.applicantMotherName, { x: 0.492, y: 0.804, width: 0.24, height: 0.020 }, { maxLines: 1, mandatory: true });
  addPunjabi('i1_appAddr_pa', 1, '26. Applicant Address (Punjabi Only)', 'Part 2 - Service', corrAddress, { x: 0.492, y: 0.854, width: 0.24, height: 0.038 }, { maxLines: 2, mandatory: true });

  // ==================== PAGE 2 ====================
  addText('i2_childName_en', 2, '27. Beneficiary Name (English)', 'Beneficiary Details', data.childName, { x: 0.425, y: 0.118, width: 0.26, height: 0.024 }, { mandatory: true });
  addPunjabi('i2_childName_pa', 2, '27. Beneficiary Name (Punjabi)', 'Beneficiary Details', data.childName, { x: 0.708, y: 0.118, width: 0.23, height: 0.024 }, { maxLines: 1, mandatory: true });

  addText('i2_father_en', 2, "28. Father's Name (English)", 'Beneficiary Details', data.childFatherName, { x: 0.425, y: 0.154, width: 0.26, height: 0.024 }, { mandatory: true });
  addPunjabi('i2_father_pa', 2, "28. Father's Name (Punjabi)", 'Beneficiary Details', data.childFatherName, { x: 0.708, y: 0.154, width: 0.23, height: 0.024 }, { maxLines: 1, mandatory: true });

  addText('i2_mother_en', 2, "29. Mother's Name (English)", 'Beneficiary Details', data.childMotherName, { x: 0.425, y: 0.191, width: 0.26, height: 0.024 }, { mandatory: true });
  addPunjabi('i2_mother_pa', 2, "29. Mother's Name (Punjabi)", 'Beneficiary Details', data.childMotherName, { x: 0.708, y: 0.191, width: 0.23, height: 0.024 }, { maxLines: 1, mandatory: true });

  addText('i2_grand_en', 2, "30. Grandfather's Name (English)", 'Beneficiary Details', data.childGrandfatherName, { x: 0.425, y: 0.227, width: 0.26, height: 0.024 });
  addPunjabi('i2_grand_pa', 2, "30. Grandfather's Name (Punjabi)", 'Beneficiary Details', data.childGrandfatherName, { x: 0.708, y: 0.227, width: 0.23, height: 0.024 }, { maxLines: 1 });

  addCheck('i2_gender_m', 2, '31. Gender: Male', 'Beneficiary Details', data.childGender === 'Male', 0.409, 0.262);
  addCheck('i2_gender_f', 2, '31. Gender: Female', 'Beneficiary Details', data.childGender === 'Female', 0.540, 0.262);
  addCheck('i2_gender_t', 2, '31. Gender: Transgender', 'Beneficiary Details', data.childGender === 'Transgender', 0.686, 0.262);

  addCheck('i2_ms_m', 2, '32. Marital: Married', 'Beneficiary Details', data.childMaritalStatus === 'Married', 0.470, 0.282);
  addCheck('i2_ms_u', 2, '32. Marital: Unmarried', 'Beneficiary Details', data.childMaritalStatus === 'Unmarried', 0.592, 0.282);
  addCheck('i2_ms_d', 2, '32. Marital: Divorced', 'Beneficiary Details', data.childMaritalStatus === 'Divorced', 0.697, 0.282);
  addCheck('i2_ms_s', 2, '32. Marital: Separated', 'Beneficiary Details', data.childMaritalStatus === 'Separated', 0.818, 0.282);
  addCheck('i2_ms_w', 2, '32. Marital: Widowed', 'Beneficiary Details', data.childMaritalStatus === 'Widowed', 0.916, 0.282);

  if (shouldShowSpouse(data.childMaritalStatus)) {
    addText('i2_spouseName', 2, "33. Beneficiary's Spouse Name", 'Beneficiary Details', data.childSpouseName, { x: 0.425, y: 0.308, width: 0.50, height: 0.024 });
    addText('i2_spouseAddr', 2, "34. Spouse's Current Address", 'Beneficiary Details', data.childSpouseAddress, { x: 0.425, y: 0.358, width: 0.50, height: 0.032 }, { maxLines: 2 });
  }

  addText('i2_dob', 2, '34. Date of Birth', 'Beneficiary Details', formatDisplayDate(data.childDob), { x: 0.425, y: 0.412, width: 0.25, height: 0.020 }, { mandatory: true });

  addText('i2_parentsBirth_en', 2, '35. Parents Address at Birth (English)', 'Beneficiary Details', data.parentsAddressAtBirth, { x: 0.425, y: 0.454, width: 0.26, height: 0.052 }, { maxLines: 3, fontSize: 8, mandatory: true });
  addPunjabi('i2_parentsBirth_pa', 2, '35. Parents Address at Birth (Punjabi)', 'Beneficiary Details', data.parentsAddressAtBirth, { x: 0.708, y: 0.454, width: 0.23, height: 0.052 }, { maxLines: 3, fontSize: 8.5, mandatory: true });

  const parentsPermVal = data.parentsPermanentSameAsAtBirth ? data.parentsAddressAtBirth : data.parentsPermanentAddress;
  const parentsPermSrc: FieldValueSource = data.parentsPermanentSameAsAtBirth ? 'auto-mapped' : 'user';
  addText('i2_parentsPerm_en', 2, '36. Parents Permanent Address (English)', 'Beneficiary Details', parentsPermVal, { x: 0.425, y: 0.534, width: 0.26, height: 0.044 }, { source: parentsPermSrc, maxLines: 3, fontSize: 8, mandatory: true });
  addPunjabi('i2_parentsPerm_pa', 2, '36. Parents Permanent Address (Punjabi)', 'Beneficiary Details', parentsPermVal, { x: 0.708, y: 0.534, width: 0.23, height: 0.044 }, { maxLines: 3, fontSize: 8.5, mandatory: true });

  const certYes = data.isBirthCertAvailable === 'Yes' || (data.isBirthCertAvailable === '' && data.prevBirthRegNo.trim().length > 0);
  addCheck('i2_cert_yes', 2, '37. Certificate Available: Yes', 'Birth Certificate / NAC', certYes, 0.292, 0.588);
  addCheck('i2_cert_no', 2, '37. Certificate Available: No', 'Birth Certificate / NAC', data.isBirthCertAvailable === 'No', 0.892, 0.588);

  if (certYes || data.prevBirthRegNo.trim() || data.prevBirthRegDate.trim() || data.copiesRequired.trim()) {
    addText('i2_regNo', 2, '35.a Birth Registration Number', 'Birth Certificate / NAC', data.prevBirthRegNo, { x: 0.535, y: 0.614, width: 0.36, height: 0.015 });
    addText('i2_regDate', 2, '35.b Date of Registration', 'Birth Certificate / NAC', formatDisplayDate(data.prevBirthRegDate), { x: 0.455, y: 0.632, width: 0.36, height: 0.015 });
    addText('i2_copies', 2, '35.c No. of Copies Required', 'Birth Certificate / NAC', data.copiesRequired, { x: 0.335, y: 0.648, width: 0.20, height: 0.015 });
  }

  addCheck('i2_pob_govt', 2, '38. Place: Govt. Health Institution', 'Place of Birth Details', data.placeOfBirthType === 'Govt. hospital', 0.278, 0.694);
  addCheck('i2_pob_priv', 2, '38. Place: Private Health Institution', 'Place of Birth Details', data.placeOfBirthType === 'Private Hospital', 0.476, 0.694);
  addCheck('i2_pob_home', 2, '38. Place: Home', 'Place of Birth Details', data.placeOfBirthType === 'Home', 0.697, 0.694);
  addCheck('i2_pob_others', 2, '38. Place: Others', 'Place of Birth Details', data.placeOfBirthType === 'Others', 0.822, 0.694);

  const isInstitution = data.placeOfBirthType === 'Govt. hospital' || data.placeOfBirthType === 'Private Hospital';
  if (isInstitution) {
    addText('i2_instName_en', 2, '39(a). Institutional Name (English)', 'Place of Birth Details', data.institutionNameAndAddress, { x: 0.425, y: 0.720, width: 0.26, height: 0.044 }, { maxLines: 3, fontSize: 8 });
    addPunjabi('i2_instName_pa', 2, '39(a). Institutional Name (Punjabi)', 'Place of Birth Details', data.institutionNameAndAddress, { x: 0.708, y: 0.720, width: 0.23, height: 0.044 }, { maxLines: 3, fontSize: 8.5 });
  }

  const birthAddr = isInstitution ? data.institutionNameAndAddress : data.homeOrOtherBirthAddress;
  addText('i2_birthAddr_en', 2, '40(b). Birth Address (English)', 'Place of Birth Details', birthAddr, { x: 0.425, y: 0.778, width: 0.26, height: 0.034 }, { maxLines: 2, fontSize: 8 });
  addPunjabi('i2_birthAddr_pa', 2, '40(b). Birth Address (Punjabi)', 'Place of Birth Details', birthAddr, { x: 0.708, y: 0.778, width: 0.23, height: 0.034 }, { maxLines: 2, fontSize: 8.5 });

  addText('i2_birthDist', 2, '41. Birth District', 'Place of Birth Details', data.registrationDistrict, { x: 0.425, y: 0.824, width: 0.30, height: 0.016 }, { mandatory: true });

  addCheck('i2_breg_u', 2, '42. Birth Region: Urban', 'Place of Birth Details', data.registrationRegion === 'Urban', 0.420, 0.838);
  addCheck('i2_breg_r', 2, '42. Birth Region: Rural', 'Place of Birth Details', data.registrationRegion === 'Rural', 0.610, 0.838);

  if (data.registrationRegion === 'Rural' && data.ruralPoliceStation.trim()) {
    addText('i2_police', 2, '43(a). Police Station Name', 'Rural Birth Details', data.ruralPoliceStation, { x: 0.555, y: 0.900, width: 0.38, height: 0.016 });
  }

  // ==================== PAGE 3 ====================
  if (data.registrationRegion === 'Rural') {
    if (data.ruralRevenueBlock.trim()) {
      addText('i3_revBlock', 3, '43(b). Revenue Block Name', 'Rural Birth Details', data.ruralRevenueBlock, { x: 0.560, y: 0.118, width: 0.38, height: 0.016 });
    }
    if (data.ruralPhcChcName.trim()) {
      addText('i3_phcChc', 3, '43(c). PHC / CHC Name', 'Rural Birth Details', data.ruralPhcChcName, { x: 0.710, y: 0.160, width: 0.23, height: 0.018 });
    }
  }

  if (data.registrationRegion === 'Urban' && data.urbanMunicipalBody.trim()) {
    addText('i3_municipal', 3, '44. Municipal Corp / Council / Nagar Panchayat', 'Urban Birth Details', data.urbanMunicipalBody, { x: 0.425, y: 0.215, width: 0.50, height: 0.028 }, { maxLines: 2 });
  }

  if (data.isBirthCertAvailable === 'No') {
    addCheck('i3_yr_1', 3, '45. Search Years: 1', 'NAC Record Search', data.nacSearchYears === '1', 0.435, 0.290);
    addCheck('i3_yr_2', 3, '45. Search Years: 2', 'NAC Record Search', data.nacSearchYears === '2', 0.648, 0.290);
    addCheck('i3_yr_3', 3, '45. Search Years: 3', 'NAC Record Search', data.nacSearchYears === '3', 0.830, 0.290);
    addText('i3_fromYr', 3, '45. Search From (YYYY)', 'NAC Record Search', data.nacSearchFromYear, { x: 0.525, y: 0.314, width: 0.15, height: 0.016 });
    addText('i3_toYr', 3, '45. Search To (YYYY)', 'NAC Record Search', data.nacSearchToYear, { x: 0.735, y: 0.314, width: 0.15, height: 0.016 });
  }

  addText('i3_declDate', 3, 'Declaration Date', 'Declaration', formatDisplayDate(data.declarationDate), { x: 0.145, y: 0.858, width: 0.20, height: 0.018 });

  return fields;
}
