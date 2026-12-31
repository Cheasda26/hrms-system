export type MaritalStatus = 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';
export type ProfileStatus = 'DRAFT' | 'SUBMITTED';
export type FamilyRelationship = 'FATHER' | 'MOTHER' | 'SIBLING' | 'SPOUSE' | 'CHILD';

export interface SupportingDocument {
  fileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface EducationEntry {
  id?: string | null;
  degreeCode: string;
  degreeTitle: string;
  major: string;
  institution: string;
  graduatedMonthYear: string;
}

export interface FamilyMemberEntry {
  id?: string | null;
  fullName: string;
  initials?: string;
  relationship: FamilyRelationship;
  dateOfBirth: string;
  phoneNumber: string;
}

export interface SaveEmployeeProfileRequest {
  maritalStatus: MaritalStatus;
  phoneCountryCode: string;
  phoneNumber: string;
  personalEmail: string;
  emergencyCountryCode: string;
  emergencyPhone: string;
  currentAddress: string;
  permanentAddress: string;
  supportingDocument?: SupportingDocument | null;
  status: ProfileStatus;
  educations: EducationEntry[];
  familyMembers: FamilyMemberEntry[];
}

export interface EmployeeProfileResponse extends SaveEmployeeProfileRequest {
  employeeId: string;
  employeeCode?: string | null;
  fullName?: string | null;
  position?: string | null;
  department?: string | null;
  branch?: string | null;
  workEmail?: string | null;
  joinDate?: string | null;
}

export interface EmployeeProfileState {
  data: EmployeeProfileResponse | null;
  loading: boolean;
  saving: boolean;
  documentUploading: boolean;
  error: string | null;
  docErrorKey: string | null;
}
