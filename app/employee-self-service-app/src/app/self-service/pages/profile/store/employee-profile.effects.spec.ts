import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideEffects } from '@ngrx/effects';
import { provideStore, Store } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { EmployeeProfileApiService } from '../employee-profile-api.service';
import { EmployeeProfileActions } from './employee-profile.actions';
import { EmployeeProfileEffects } from './employee-profile.effects';
import { EmployeeProfileResponse, EmployeeProfileState } from './employee-profile.models';
import { employeeProfileFeature } from './employee-profile.reducer';

describe('EmployeeProfileEffects', () => {
  let api: jasmine.SpyObj<EmployeeProfileApiService>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;
  const education = {
    id: 'edu-1',
    degreeCode: 'BBA',
    degreeTitle: 'Bachelor',
    major: 'Finance',
    institution: 'ARDB',
    graduatedMonthYear: 'May 2020',
  };
  const familyMember = {
    id: 'fam-1',
    fullName: 'Sok Dara',
    relationship: 'FATHER' as const,
    dateOfBirth: '1960-01-01',
    phoneNumber: '+855 12 345 678',
  };

  const mockProfile: EmployeeProfileResponse = {
    employeeId: 'emp-0001',
    maritalStatus: 'MARRIED',
    phoneCountryCode: '+855',
    phoneNumber: '12 345 678',
    personalEmail: 'nita@example.com',
    emergencyCountryCode: '+855',
    emergencyPhone: '98 765 432',
    currentAddress: 'A',
    permanentAddress: 'B',
    status: 'DRAFT',
    educations: [],
    familyMembers: [],
  };

  beforeEach(() => {
    api = jasmine.createSpyObj<EmployeeProfileApiService>('EmployeeProfileApiService', [
      'load',
      'save',
      'uploadDocument',
    ]);
    snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(EmployeeProfileEffects),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        { provide: EmployeeProfileApiService, useValue: api },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    });
  });

  function effects(): EmployeeProfileEffects {
    return TestBed.inject(EmployeeProfileEffects);
  }

  it('AC-EP-01 loads the employee profile through the NgRx effect', (done) => {
    api.load.and.returnValue(of(mockProfile));
    effects().load$.subscribe((action) => {
      expect(action).toEqual(EmployeeProfileActions.loadSuccess({ data: mockProfile }));
      done();
    });
    TestBed.inject(Store).dispatch(EmployeeProfileActions.load());
  });

  it('AC-EP-04 accepts PDF documents and reports upload success', (done) => {
    api.uploadDocument.and.returnValue(
      of({ fileName: 'id.pdf', contentType: 'application/pdf', sizeBytes: 1024 }),
    );
    const file = new File(['pdf'], 'id.pdf', { type: 'application/pdf' });
    effects().uploadDocument$.subscribe((action) => {
      expect(action.type).toContain('uploadDocumentSuccess');
      done();
    });
    TestBed.inject(Store).dispatch(EmployeeProfileActions.uploadDocument({ file }));
  });

  it('AC-EP-05 rejects unsupported document types', (done) => {
    const file = new File(['exe'], 'x.exe', { type: 'application/octet-stream' });
    effects().uploadDocument$.subscribe((action) => {
      expect(action).toEqual(
        EmployeeProfileActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }),
      );
      done();
    });
    TestBed.inject(Store).dispatch(EmployeeProfileActions.uploadDocument({ file }));
  });

  it('AC-EP-05 rejects documents larger than 5 MB', (done) => {
    const file = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.pdf', {
      type: 'application/pdf',
    });
    effects().uploadDocument$.subscribe((action) => {
      expect(action).toEqual(
        EmployeeProfileActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }),
      );
      done();
    });
    TestBed.inject(Store).dispatch(EmployeeProfileActions.uploadDocument({ file }));
  });

  it('AC-EP-07 AC-EP-08 adds, updates, and removes education in NgRx state', () => {
    const loaded: EmployeeProfileState = {
      data: { ...mockProfile, educations: [education] },
      loading: false,
      saving: false,
      documentUploading: false,
      error: null,
      docErrorKey: null,
    };
    const added = {
      ...education,
      id: 'edu-2',
      degreeCode: 'MBA',
      degreeTitle: 'Master',
    };
    const afterAdd = employeeProfileFeature.reducer(
      loaded,
      EmployeeProfileActions.addEducation({ entry: added }),
    );
    const afterUpdate = employeeProfileFeature.reducer(
      afterAdd,
      EmployeeProfileActions.updateEducation({
        entry: { ...added, degreeTitle: 'Master of Business' },
      }),
    );
    const afterRemove = employeeProfileFeature.reducer(
      afterUpdate,
      EmployeeProfileActions.removeEducation({ id: 'edu-2' }),
    );

    expect(afterAdd.data?.educations.length).toBe(2);
    expect(afterUpdate.data?.educations[1].degreeTitle).toBe('Master of Business');
    expect(afterRemove.data?.educations).toEqual([education]);
  });

  it('AC-EP-10 AC-EP-11 adds, updates, and removes family members in NgRx state', () => {
    const loaded: EmployeeProfileState = {
      data: { ...mockProfile, familyMembers: [familyMember] },
      loading: false,
      saving: false,
      documentUploading: false,
      error: null,
      docErrorKey: null,
    };
    const added = { ...familyMember, id: 'fam-2', fullName: 'Chan Dara' };
    const afterAdd = employeeProfileFeature.reducer(
      loaded,
      EmployeeProfileActions.addFamilyMember({ entry: added }),
    );
    const afterUpdate = employeeProfileFeature.reducer(
      afterAdd,
      EmployeeProfileActions.updateFamilyMember({
        entry: { ...added, phoneNumber: '+855 98 765 432' },
      }),
    );
    const afterRemove = employeeProfileFeature.reducer(
      afterUpdate,
      EmployeeProfileActions.removeFamilyMember({ id: 'fam-2' }),
    );

    expect(afterAdd.data?.familyMembers.length).toBe(2);
    expect(afterUpdate.data?.familyMembers[1].phoneNumber).toBe('+855 98 765 432');
    expect(afterRemove.data?.familyMembers).toEqual([familyMember]);
  });

  it('AC-EP-12 saves a DRAFT', (done) => {
    api.save.and.returnValue(of({ ...mockProfile, status: 'DRAFT' }));
    effects().save$.subscribe((action) => {
      expect(action).toEqual(
        EmployeeProfileActions.saveSuccess({ data: { ...mockProfile, status: 'DRAFT' } }),
      );
      done();
    });
    TestBed.inject(Store).dispatch(
      EmployeeProfileActions.save({ request: { ...mockProfile, status: 'DRAFT' } }),
    );
  });

  it('AC-EP-13 saves a SUBMITTED profile', (done) => {
    api.save.and.returnValue(of({ ...mockProfile, status: 'SUBMITTED' }));
    effects().save$.subscribe((action) => {
      expect(action).toEqual(
        EmployeeProfileActions.saveSuccess({ data: { ...mockProfile, status: 'SUBMITTED' } }),
      );
      done();
    });
    TestBed.inject(Store).dispatch(
      EmployeeProfileActions.save({ request: { ...mockProfile, status: 'SUBMITTED' } }),
    );
  });

  it('AC-EP-12 AC-EP-13 shows translated snackbar feedback for draft and submission success', () => {
    TestBed.inject(Store).dispatch(
      EmployeeProfileActions.saveSuccess({ data: { ...mockProfile, status: 'DRAFT' } }),
    );
    TestBed.inject(Store).dispatch(
      EmployeeProfileActions.saveSuccess({ data: { ...mockProfile, status: 'SUBMITTED' } }),
    );

    expect(snackBar.open).toHaveBeenCalledWith('EP.FEEDBACK.DRAFT_SAVED', undefined, { duration: 4000 });
    expect(snackBar.open).toHaveBeenCalledWith('EP.FEEDBACK.SUBMITTED', undefined, { duration: 4000 });
  });

  it('AC-EP-12 shows translated snackbar feedback when profile saving fails', () => {
    TestBed.inject(Store).dispatch(EmployeeProfileActions.saveFailure({ error: 'server unavailable' }));

    expect(snackBar.open).toHaveBeenCalledWith('EP.FEEDBACK.ERROR', undefined, { duration: 4000 });
  });
});
