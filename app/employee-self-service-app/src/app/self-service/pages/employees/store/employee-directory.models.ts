import {
  EmployeeProfileResponse,
  SaveEmployeeProfileRequest,
  SupportingDocument,
} from '../../profile/store/employee-profile.models';

export interface SaveEmployeeJobRequest {
  employeeCode: string;
  fullName: string;
  position: string;
  department: string;
  branch: string;
  workEmail: string;
  joinDate: string;
}

export interface EmployeeSummary {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  position: string;
  department: string;
  branch: string;
}

export interface EmployeePageResponse {
  items: EmployeeSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface EmployeeFiltersResponse {
  departments: string[];
  branches: string[];
}

export interface EmployeeDetail {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  position: string;
  department: string;
  branch: string;
  workEmail: string;
  joinDate: string;
  profile: EmployeeProfileResponse | null;
}

export interface EmployeeListQuery {
  search: string;
  department: string;
  branch: string;
  page: number;
  size: number;
}

export interface EmployeeDirectoryState {
  items: EmployeeSummary[];
  totalElements: number;
  page: number;
  size: number;
  search: string;
  department: string;
  branch: string;
  departments: string[];
  branches: string[];
  filtersLoaded: boolean;
  listLoaded: boolean;
  listLoading: boolean;
  listErrorKey: string | null;
  selectedEmployee: EmployeeDetail | null;
  detailLoading: boolean;
  detailNotFound: boolean;
  detailErrorKey: string | null;
  mutating: boolean;
  documentUploading: boolean;
  uploadedDocument: SupportingDocument | null;
  docErrorKey: string | null;
}

export type { SaveEmployeeProfileRequest, SupportingDocument };
