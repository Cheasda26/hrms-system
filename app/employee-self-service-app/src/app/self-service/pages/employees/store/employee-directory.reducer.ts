import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { EmployeeDirectoryActions } from './employee-directory.actions';
import { EmployeeDirectoryState, EmployeeListQuery } from './employee-directory.models';

export const initialEmployeeDirectoryState: EmployeeDirectoryState = {
  items: [],
  totalElements: 0,
  page: 0,
  size: 10,
  search: '',
  department: '',
  branch: '',
  departments: [],
  branches: [],
  filtersLoaded: false,
  listLoaded: false,
  listLoading: false,
  listErrorKey: null,
  selectedEmployee: null,
  detailLoading: false,
  detailNotFound: false,
  detailErrorKey: null,
  mutating: false,
  documentUploading: false,
  uploadedDocument: null,
  docErrorKey: null,
};

const reducer = createReducer(
  initialEmployeeDirectoryState,
  on(
    EmployeeDirectoryActions.loadList,
    (state): EmployeeDirectoryState => ({
      ...state,
      listLoading: true,
      listErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadListSuccess,
    (state, { response }): EmployeeDirectoryState => ({
      ...state,
      items: response.items,
      totalElements: response.totalElements,
      page: response.page,
      size: response.size,
      listLoaded: true,
      listLoading: false,
      listErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadListFailure,
    (state, { errorKey }): EmployeeDirectoryState => ({
      ...state,
      listLoading: false,
      listErrorKey: errorKey,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadFiltersSuccess,
    (state, { response }): EmployeeDirectoryState => ({
      ...state,
      departments: response.departments,
      branches: response.branches,
      filtersLoaded: true,
    }),
  ),
  on(
    EmployeeDirectoryActions.setSearch,
    (state, { search }): EmployeeDirectoryState => ({
      ...state,
      search,
      page: 0,
      listLoaded: false,
    }),
  ),
  on(
    EmployeeDirectoryActions.setDepartment,
    (state, { department }): EmployeeDirectoryState => ({
      ...state,
      department,
      page: 0,
      listLoaded: false,
    }),
  ),
  on(
    EmployeeDirectoryActions.setBranch,
    (state, { branch }): EmployeeDirectoryState => ({
      ...state,
      branch,
      page: 0,
      listLoaded: false,
    }),
  ),
  on(
    EmployeeDirectoryActions.setPage,
    (state, { page, size }): EmployeeDirectoryState => ({
      ...state,
      page: size !== state.size ? 0 : page,
      size,
      listLoaded: false,
    }),
  ),
  on(
    EmployeeDirectoryActions.clearFilters,
    (state): EmployeeDirectoryState => ({
      ...state,
      search: '',
      department: '',
      branch: '',
      page: 0,
      listLoaded: false,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadDetail,
    (state): EmployeeDirectoryState => ({
      ...state,
      selectedEmployee: null,
      detailLoading: true,
      detailNotFound: false,
      detailErrorKey: null,
      documentUploading: false,
      uploadedDocument: null,
      docErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadDetailSuccess,
    (state, { detail }): EmployeeDirectoryState => ({
      ...state,
      selectedEmployee: detail,
      detailLoading: false,
      detailNotFound: false,
      detailErrorKey: null,
      uploadedDocument: detail.profile?.supportingDocument ?? null,
      docErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadDetailNotFound,
    (state): EmployeeDirectoryState => ({
      ...state,
      selectedEmployee: null,
      detailLoading: false,
      detailNotFound: true,
      detailErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.loadDetailFailure,
    (state, { errorKey }): EmployeeDirectoryState => ({
      ...state,
      selectedEmployee: null,
      detailLoading: false,
      detailNotFound: false,
      detailErrorKey: errorKey,
    }),
  ),
  on(
    EmployeeDirectoryActions.createEmployee,
    EmployeeDirectoryActions.updateEmployee,
    EmployeeDirectoryActions.upsertProfile,
    EmployeeDirectoryActions.deleteEmployee,
    (state): EmployeeDirectoryState => ({
      ...state,
      mutating: true,
    }),
  ),
  on(
    EmployeeDirectoryActions.createEmployeeSuccess,
    (state): EmployeeDirectoryState => ({
      ...state,
      mutating: false,
      listLoaded: false,
      filtersLoaded: false,
    }),
  ),
  on(
    EmployeeDirectoryActions.updateEmployeeSuccess,
    (state, { detail }): EmployeeDirectoryState => ({
      ...state,
      mutating: false,
      listLoaded: false,
      filtersLoaded: false,
      selectedEmployee:
        state.selectedEmployee?.employeeId === detail.employeeId ? detail : state.selectedEmployee,
    }),
  ),
  on(
    EmployeeDirectoryActions.upsertProfileSuccess,
    (state, { detail }): EmployeeDirectoryState => ({
      ...state,
      mutating: false,
      selectedEmployee: detail,
      uploadedDocument: detail.profile?.supportingDocument ?? null,
      docErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.uploadDocument,
    (state): EmployeeDirectoryState => ({
      ...state,
      documentUploading: true,
      docErrorKey: null,
    }),
  ),
  on(
    EmployeeDirectoryActions.uploadDocumentSuccess,
    (state, { document }): EmployeeDirectoryState => ({
      ...state,
      documentUploading: false,
      uploadedDocument: document,
      docErrorKey: null,
      selectedEmployee: state.selectedEmployee
        ? {
            ...state.selectedEmployee,
            profile: state.selectedEmployee.profile
              ? { ...state.selectedEmployee.profile, supportingDocument: document }
              : null,
          }
        : null,
    }),
  ),
  on(
    EmployeeDirectoryActions.uploadDocumentFailure,
    EmployeeDirectoryActions.rejectDocument,
    (state, { errorKey }): EmployeeDirectoryState => ({
      ...state,
      documentUploading: false,
      docErrorKey: errorKey,
    }),
  ),
  on(
    EmployeeDirectoryActions.deleteEmployeeSuccess,
    (state, { employeeId }): EmployeeDirectoryState => ({
      ...state,
      mutating: false,
      listLoaded: false,
      filtersLoaded: false,
      selectedEmployee:
        state.selectedEmployee?.employeeId === employeeId ? null : state.selectedEmployee,
    }),
  ),
  on(
    EmployeeDirectoryActions.mutationFailure,
    (state): EmployeeDirectoryState => ({
      ...state,
      mutating: false,
    }),
  ),
);

export const employeeDirectoryFeature = createFeature({
  name: 'employeeDirectory',
  reducer,
  extraSelectors: ({
    selectSearch,
    selectDepartment,
    selectBranch,
    selectPage,
    selectSize,
  }) => ({
    selectListQuery: createSelector(
      selectSearch,
      selectDepartment,
      selectBranch,
      selectPage,
      selectSize,
      (search, department, branch, page, size): EmployeeListQuery => ({
        search,
        department,
        branch,
        page,
        size,
      }),
    ),
  }),
});
