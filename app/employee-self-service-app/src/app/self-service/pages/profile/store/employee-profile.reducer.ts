import { createFeature, createReducer, on } from '@ngrx/store';

import { EmployeeProfileActions } from './employee-profile.actions';
import { EmployeeProfileState } from './employee-profile.models';

const initialState: EmployeeProfileState = {
  data: null,
  loading: false,
  saving: false,
  documentUploading: false,
  error: null,
  docErrorKey: null,
};

export const employeeProfileFeature = createFeature({
  name: 'employeeProfile',
  reducer: createReducer(
    initialState,
    on(EmployeeProfileActions.load, (state) => ({ ...state, loading: true, error: null })),
    on(EmployeeProfileActions.loadSuccess, (state, { data }) => ({
      ...state,
      data,
      loading: false,
      error: null,
    })),
    on(EmployeeProfileActions.loadFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),
    on(EmployeeProfileActions.save, (state) => ({ ...state, saving: true, error: null })),
    on(EmployeeProfileActions.saveSuccess, (state, { data }) => ({
      ...state,
      data,
      saving: false,
      error: null,
    })),
    on(EmployeeProfileActions.saveFailure, (state, { error }) => ({
      ...state,
      saving: false,
      error,
    })),
    on(EmployeeProfileActions.uploadDocument, (state) => ({
      ...state,
      documentUploading: true,
      error: null,
      docErrorKey: null,
    })),
    on(EmployeeProfileActions.uploadDocumentSuccess, (state, { document }) =>
      state.data
        ? {
            ...state,
            data: { ...state.data, supportingDocument: document },
            documentUploading: false,
            docErrorKey: null,
          }
        : { ...state, documentUploading: false, docErrorKey: null },
    ),
    on(EmployeeProfileActions.uploadDocumentFailure, (state) => ({
      ...state,
      documentUploading: false,
      docErrorKey: 'EP.DOC.ERROR_INVALID',
    })),
    on(EmployeeProfileActions.rejectDocument, (state, { errorKey }) => ({
      ...state,
      documentUploading: false,
      docErrorKey: errorKey,
    })),
    on(EmployeeProfileActions.addEducation, (state, { entry }) =>
      state.data
        ? { ...state, data: { ...state.data, educations: [...state.data.educations, entry] } }
        : state,
    ),
    on(EmployeeProfileActions.updateEducation, (state, { entry }) =>
      state.data
        ? {
            ...state,
            data: {
              ...state.data,
              educations: state.data.educations.map((item) =>
                item.id === entry.id ? entry : item,
              ),
            },
          }
        : state,
    ),
    on(EmployeeProfileActions.removeEducation, (state, { id }) =>
      state.data
        ? {
            ...state,
            data: {
              ...state.data,
              educations: state.data.educations.filter((item) => item.id !== id),
            },
          }
        : state,
    ),
    on(EmployeeProfileActions.addFamilyMember, (state, { entry }) =>
      state.data
        ? { ...state, data: { ...state.data, familyMembers: [...state.data.familyMembers, entry] } }
        : state,
    ),
    on(EmployeeProfileActions.updateFamilyMember, (state, { entry }) =>
      state.data
        ? {
            ...state,
            data: {
              ...state.data,
              familyMembers: state.data.familyMembers.map((item) =>
                item.id === entry.id ? entry : item,
              ),
            },
          }
        : state,
    ),
    on(EmployeeProfileActions.removeFamilyMember, (state, { id }) =>
      state.data
        ? {
            ...state,
            data: {
              ...state.data,
              familyMembers: state.data.familyMembers.filter((item) => item.id !== id),
            },
          }
        : state,
    ),
  ),
});
