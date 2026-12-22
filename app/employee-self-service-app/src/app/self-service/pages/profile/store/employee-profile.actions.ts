import { createActionGroup, emptyProps, props } from '@ngrx/store';

import {
  EducationEntry,
  EmployeeProfileResponse,
  FamilyMemberEntry,
  SaveEmployeeProfileRequest,
  SupportingDocument,
} from './employee-profile.models';

export const EmployeeProfileActions = createActionGroup({
  source: 'Employee Profile',
  events: {
    load: emptyProps(),
    loadSuccess: props<{ data: EmployeeProfileResponse }>(),
    loadFailure: props<{ error: string }>(),
    save: props<{ request: SaveEmployeeProfileRequest }>(),
    saveSuccess: props<{ data: EmployeeProfileResponse }>(),
    saveFailure: props<{ error: string }>(),
    uploadDocument: props<{ file: File }>(),
    uploadDocumentSuccess: props<{ document: SupportingDocument }>(),
    uploadDocumentFailure: props<{ error: string }>(),
    rejectDocument: props<{ errorKey: string }>(),
    addEducation: props<{ entry: EducationEntry }>(),
    updateEducation: props<{ entry: EducationEntry }>(),
    removeEducation: props<{ id: string }>(),
    addFamilyMember: props<{ entry: FamilyMemberEntry }>(),
    updateFamilyMember: props<{ entry: FamilyMemberEntry }>(),
    removeFamilyMember: props<{ id: string }>(),
  },
});
