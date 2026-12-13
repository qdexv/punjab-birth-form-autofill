export type FormType = 'delayed-birth-7p' | 'delayed-birth-11p' | 'issuance-nac-3p';
export type Gender = '' | 'Male' | 'Female' | 'Transgender';
export type MaritalStatus = '' | 'Married' | 'Unmarried' | 'Divorced' | 'Separated' | 'Widowed';
export type RegionType = '' | 'Rural' | 'Urban';
export type Religion = '' | 'Sikh' | 'Hindu' | 'Muslim' | 'Christian' | 'Others';
export type PlaceOfBirthType = '' | 'Govt. hospital' | 'Private Hospital' | 'Home' | 'Others';
export type RelationType = '' | 'Self' | 'Others';

export interface NacEntry {
  certificateNo: string;
  issueDate: string;
  fromDate: string;
  toDate: string;
}

export interface WitnessInfo {
  name: string;
  designation: 'Sarpanch' | 'Panch' | 'Municipal Councilor' | 'MLA' | 'MP' | 'Gazetted Officer' | '';
  areaOrDepartment: string;
}

export interface SiblingRow {
  birthOrder: string;
  name: string;
  gender: Gender;
  dob: string;
}

export interface AttachedDocuments {
  withinOneYear: {
    idResidenceProof: boolean;
    affidavit: boolean;
    nac: boolean;
    birthProof: boolean;
    twoWitnesses: boolean;
  };
  afterOneYear: {
    idResidenceProof: boolean;
    selfDeclaration: boolean;
    twoWitnesses: boolean;
    threeYearNac: boolean;
    birthProof: boolean;
    siblingProof: boolean;
  };
}

export interface BirthFormData {
  // Part 1 - Personal Details of Applicant
  applicantName: string;
  applicantFatherName: string;
  applicantMotherName: string;
  applicantDob: string;
  applicantAge: string;
  applicantGender: Gender;
  applicantMaritalStatus: MaritalStatus;
  applicantSpouseName: string;
  applicantMobile: string;
  applicantEmail: string;
  applicantRegion: RegionType;
  applicantPermanentAddress: string;
  applicantPermanentPin: string;
  applicantPermanentTehsil: string;
  applicantPermanentDistrict: string;
  applicantPermanentState: string;
  applicantPermanentVillage: string;
  correspondenceSameAsPermanent: boolean;
  applicantCorrespondenceAddress: string;
  applicantCorrespondencePin: string;
  applicantCorrespondenceTehsil: string;
  applicantCorrespondenceDistrict: string;
  applicantCorrespondenceState: string;
  applicantCorrespondenceVillage: string;

  // Part 2 - Service & Beneficiary / Child Details
  relationWithBeneficiary: RelationType;
  relationOtherText: string;
  childName: string;
  childMotherName: string;
  childFatherName: string;
  childGrandfatherName: string;
  childGender: Gender;
  fatherReligion: Religion;
  childDobUnknown: boolean;
  childDob: string;
  childAgeIfUnknown: string;
  childMaritalStatus: MaritalStatus;
  childSpouseName: string;
  childSpouseAddress: string;
  motherAgeAtBirth: string;
  birthOrder: string;
  parentsAddressAtBirth: string;
  parentsPermanentSameAsAtBirth: boolean;
  parentsPermanentAddress: string;
  reasonForDelayedRegistration: string;

  // 38 - Birthplace Details
  registrationRegion: RegionType;
  registrationDistrict: string;
  registrationTehsil: string;
  placeOfBirthType: PlaceOfBirthType;
  institutionNameAndAddress: string;
  homeOrOtherBirthAddress: string;

  // 39-41 - Additional Details
  informantSameAsApplicant: boolean;
  informantName: string;
  informantAddress: string;
  nacEntries: NacEntry[];
  blockOffice: string;

  // Part 3 - Required Documents Checklist
  attachedDocuments: AttachedDocuments;

  // Page 4 - Declaration
  declarationDate: string;

  // Page 5 - Witnesses
  witness1: WitnessInfo;
  witness2: WitnessInfo;

  // Page 6-7 - Self-Declaration (After 1 year or when applicable)
  includeSelfDeclaration: boolean;
  selfDeclDaiName: string;
  selfDeclPaternalVillage: string;
  selfDeclPaternalTehsilDistrict: string;
  selfDeclMaternalVillage: string;
  selfDeclMaternalTehsilDistrict: string;
  selfDeclTotalLiveChildren: string;
  selfDeclSiblings: SiblingRow[];
  selfDeclPurpose: string;

  // 3-Page Issuance / NAC Form Specific Fields
  isBirthCertAvailable: '' | 'Yes' | 'No';
  prevBirthRegNo: string;
  prevBirthRegDate: string;
  copiesRequired: string;
  ruralPoliceStation: string;
  ruralRevenueBlock: string;
  ruralPhcChcName: string;
  urbanMunicipalBody: string;
  nacSearchYears: '' | '1' | '2' | '3';
  nacSearchFromYear: string;
  nacSearchToYear: string;

  // Pages 8-11 Annexures (Dai Certificate, Dai Decl, Nanke Decl, DPH-361)
  daiHusbandName: string;
  daiAge: string;
  daiVillage: string;
  nankeDeclarantName: string;
  nankeFatherOrHusbandName: string;
  nankeAddress: string;
  fatherEducation: string;
  motherEducation: string;
  fatherOccupation: string;
  motherOccupation: string;
  motherAgeAtMarriage: string;
  deliveryAttentionType: '' | '1' | '2' | '3' | '4' | '5';
  deliveryMethod: '' | '1' | '2' | '3';
  birthWeightKg: string;
  pregnancyDurationWeeks: string;
}

export type FieldValueSource = 'user' | 'auto-mapped' | 'ai-transliterated' | 'ai-translated' | 'user-edited';

export interface NormalizedBox {
  /** 0..1 from left edge of page */
  x: number;
  /** 0..1 from top edge of page */
  y: number;
  /** 0..1 width of bounding box */
  width: number;
  /** 0..1 height of bounding box */
  height: number;
}

export interface MappedPdfField {
  id: string;
  page: number; // 1-indexed (1..7)
  label: string;
  section: string;
  kind: 'text' | 'punjabi' | 'checkbox';
  value: string;
  checked?: boolean;
  source: FieldValueSource;
  box: NormalizedBox;
  fontSize?: number;
  maxLines?: number;
  mandatory?: boolean;
  align?: 'left' | 'center';
}

export interface MissingFieldWarning {
  id: string;
  label: string;
  section: string;
  page: number;
}

export interface UploadedPhotos {
  applicantPhotoDataUrl?: string;
  beneficiaryPhotoDataUrl?: string;
  daiPhotoDataUrl?: string;
}

export interface PageAnalysis {
  pageNumber: number;
  width: number;
  height: number;
  textItemCount: number;
  usedOcr: boolean;
  ocrConfidence?: number;
  detectedLabels: string[];
  previewDataUrl: string;
  /** Detected vertical/horizontal calibration offset in normalized units */
  offsetX: number;
  offsetY: number;
}

export interface PdfAnalysisResult {
  fileName: string;
  fileSizeBytes: number;
  pageCount: number;
  formType: FormType;
  isExpectedSevenPageForm: boolean;
  hasAcroFormFields: boolean;
  acroFormFieldNames: string[];
  isScannedPdf: boolean;
  pages: PageAnalysis[];
}
