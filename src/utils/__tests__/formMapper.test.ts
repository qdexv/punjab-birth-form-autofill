import { describe, expect, it } from 'vitest';
import {
  buildMappedPdfFields,
  calculateAgeYears,
  createInitialFormData,
  formatDisplayDate,
  isRegistrationAfterOneYear,
  shouldShowSpouse,
  validateMandatoryFields,
} from '../formMapper';
import { toPunjabi } from '../punjabiTransliterator';
import { buildIssuancePdfFields, validateIssuanceMandatoryFields } from '../issuanceFormMapper';

describe('punjabiTransliterator', () => {
  it('translates official Punjab districts and terms accurately', () => {
    expect(toPunjabi('Ludhiana')).toBe('ਲੁਧਿਆਣਾ');
    expect(toPunjabi('Amritsar')).toBe('ਅੰਮ੍ਰਿਤਸਰ');
    expect(toPunjabi('Civil Hospital, Ludhiana, Punjab')).toBe(
      'ਸਿਵਲ ਹਸਪਤਾਲ, ਲੁਧਿਆਣਾ, ਪੰਜਾਬ'
    );
  });

  it('transliterates Punjabi names and nasalized words cleanly', () => {
    expect(toPunjabi('Gurpreet Singh')).toBe('ਗੁਰਪ੍ਰੀਤ ਸਿੰਘ');
    expect(toPunjabi('Harjinder Singh')).toBe('ਹਰਜਿੰਦਰ ਸਿੰਘ');
    expect(toPunjabi('Manjit Kaur')).toBe('ਮਨਜੀਤ ਕੌਰ');
    expect(toPunjabi('RASHA')).toBe('ਰਾਸ਼ਾ');
    expect(toPunjabi('Gobind Nagar')).toBe('ਗੋਬਿੰਦ ਨਗਰ');
    expect(toPunjabi('Main Bazar, Sidhwan')).toBe('ਮੇਨ ਬਜ਼ਾਰ, ਸਿੱਧਵਾਂ');
  });

  it('preserves existing Gurmukhi input untouched', () => {
    expect(toPunjabi('ਮਨਪ੍ਰੀਤ ਕੌਰ')).toBe('ਮਨਪ੍ਰੀਤ ਕੌਰ');
  });
});

describe('formMapper conditional logic & mapping', () => {
  it('handles correspondence same as permanent address auto-copy', () => {
    const data = createInitialFormData();
    data.applicantPermanentAddress = 'H.No 42, Model Town';
    data.applicantPermanentPin = '141002';
    data.applicantPermanentDistrict = 'Ludhiana';
    data.correspondenceSameAsPermanent = true;

    const mapped = buildMappedPdfFields(data);
    const corrAddr = mapped.find((f) => f.id === 'p1_corrAddr');
    const corrPin = mapped.find((f) => f.id === 'p1_corrPin');
    const corrCheck = mapped.find((f) => f.id === 'p1_corrSame');

    expect(corrAddr?.value).toBe('H.No 42, Model Town');
    expect(corrAddr?.source).toBe('auto-mapped');
    expect(corrPin?.value).toBe('141002');
    expect(corrCheck?.checked).toBe(true);
  });

  it('shows spouse field only for Married, Separated, or Widowed', () => {
    expect(shouldShowSpouse('Married')).toBe(true);
    expect(shouldShowSpouse('Separated')).toBe(true);
    expect(shouldShowSpouse('Widowed')).toBe(true);
    expect(shouldShowSpouse('Unmarried')).toBe(false);
    expect(shouldShowSpouse('Divorced')).toBe(false);
  });

  it('detects registration after one year accurately', () => {
    expect(isRegistrationAfterOneYear('2020-01-15', '2026-01-01')).toBe(true);
    expect(isRegistrationAfterOneYear('2025-10-01', '2026-01-01')).toBe(false);
  });

  it('maps up to 4 NAC entries on Page 3', () => {
    const data = createInitialFormData();
    data.nacEntries = [
      { certificateNo: 'NAC-01', issueDate: '2026-01-01', fromDate: '2020-01-01', toDate: '2020-12-31' },
      { certificateNo: 'NAC-02', issueDate: '2026-01-01', fromDate: '2021-01-01', toDate: '2021-12-31' },
      { certificateNo: 'NAC-03', issueDate: '2026-01-01', fromDate: '2022-01-01', toDate: '2022-12-31' },
      { certificateNo: 'NAC-04', issueDate: '2026-01-01', fromDate: '2023-01-01', toDate: '2023-12-31' },
    ];
    const mapped = buildMappedPdfFields(data);
    expect(mapped.find((f) => f.id === 'p3_nac_1_no')?.value).toBe('NAC-01');
    expect(mapped.find((f) => f.id === 'p3_nac_4_no')?.value).toBe('NAC-04');
    expect(mapped.find((f) => f.id === 'p3_nac_1_issue')?.value).toBe('01/01/2026');
  });

  it('maps Self-Declaration pages 6-7 when registration is >1 year', () => {
    const data = createInitialFormData();
    data.applicantName = 'Harpreet Singh';
    data.childName = 'Simran Kaur';
    data.childDob = '2018-05-10';
    data.declarationDate = '2026-06-01';

    const mapped = buildMappedPdfFields(data);
    expect(mapped.some((f) => f.page === 6)).toBe(true);
    expect(mapped.some((f) => f.page === 7)).toBe(true);
    expect(mapped.find((f) => f.id === 'p7_date_1')?.value).toBe('01/06/2026');
  });

  it('never fabricates missing mandatory fields', () => {
    const data = createInitialFormData();
    const missing = validateMandatoryFields(data);
    expect(missing.length).toBeGreaterThan(10);
    const mapped = buildMappedPdfFields(data);
    expect(mapped.find((f) => f.id === 'p1_applicantName')?.value).toBe('');
  });

  it('formats dates and calculates age accurately', () => {
    expect(formatDisplayDate('2024-03-09')).toBe('09/03/2024');
    expect(calculateAgeYears('2000-06-01', '2026-06-01')).toBe('26');
    expect(calculateAgeYears('2000-06-02', '2026-06-01')).toBe('25');
  });
});

describe('issuanceFormMapper (3-page Issuance / NAC form)', () => {
  it('maps Page 1 Punjabi-only applicant fields (23-26) and Page 2 bilingual fields', () => {
    const data = createInitialFormData();
    data.applicantName = 'Gurpreet Singh';
    data.applicantFatherName = 'Harjinder Singh';
    data.applicantMotherName = 'Sukhwinder Kaur';
    data.applicantPermanentAddress = 'Gobind Nagar, Faridkot';
    data.correspondenceSameAsPermanent = true;
    data.childName = 'Rasha';
    data.isBirthCertAvailable = 'No';
    data.nacSearchYears = '3';
    data.nacSearchFromYear = '2019';
    data.nacSearchToYear = '2021';

    const fields = buildIssuancePdfFields(data);
    expect(fields.find((f) => f.id === 'i1_appName_pa')?.value).toContain('ਸਿੰਘ');
    expect(fields.find((f) => f.id === 'i1_appAddr_pa')?.value).toContain('ਗੋਬਿੰਦ ਨਗਰ');
    expect(fields.find((f) => f.id === 'i2_childName_pa')?.value).toBe('ਰਾਸ਼ਾ');
    expect(fields.find((f) => f.id === 'i2_cert_no')?.checked).toBe(true);
    expect(fields.find((f) => f.id === 'i3_yr_3')?.checked).toBe(true);
    expect(fields.find((f) => f.id === 'i3_fromYr')?.value).toBe('2019');
  });

  it('validates mandatory fields for 3-page form without fabricating', () => {
    const data = createInitialFormData();
    const missing = validateIssuanceMandatoryFields(data);
    expect(missing.length).toBeGreaterThan(10);
  });

  it('maps Pages 8-11 annexures when includeAnnexures is true', () => {
    const data = createInitialFormData();
    data.childName = 'Simran Kaur';
    data.childDob = '2020-03-10';
    data.selfDeclDaiName = 'Banto Devi';
    data.daiVillage = 'Sidhwan';
    data.nankeDeclarantName = 'Karamjit Singh';
    data.fatherEducation = '10th Pass';

    const fields = buildMappedPdfFields(data, {}, {}, true);
    expect(fields.some((f) => f.page === 8 && f.id === 'p8_daiName')).toBe(true);
    expect(fields.some((f) => f.page === 9 && f.id === 'p9_daiVillage')).toBe(true);
    expect(fields.some((f) => f.page === 10 && f.id === 'p10_declName')).toBe(true);
    expect(fields.some((f) => f.page === 11 && f.id === 'p11_fatherEdu')).toBe(true);
  });
});
