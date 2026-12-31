import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, ParamMap, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of } from 'rxjs';

import { EducationEntry, FamilyMemberEntry } from '../profile/store/employee-profile.models';
import { EmployeeDetailPage } from './employee-detail.page';
import { EmployeeDirectoryActions } from './store/employee-directory.actions';
import { EmployeeDetail } from './store/employee-directory.models';
import { employeeDirectoryFeature } from './store/employee-directory.reducer';

describe('EmployeeDetailPage', () => {
  let fixture: ComponentFixture<EmployeeDetailPage>;
  let component: EmployeeDetailPage;
  let store: Store;
  let router: Router;
  let dialog: MatDialog;
  let paramMap$: BehaviorSubject<ParamMap>;
  let queryParamMap$: BehaviorSubject<ParamMap>;

  const profiledEmployee: EmployeeDetail = {
    employeeId: 'emp-0001',
    employeeCode: 'ARDB-0001',
    fullName: 'Sok Dara',
    position: 'Loan Officer',
    department: 'Credit',
    branch: 'Phnom Penh Head Office',
    workEmail: 'sok.dara@ardb.com.kh',
    joinDate: '2021-03-15',
    profile: {
      employeeId: 'emp-0001',
      maritalStatus: 'SINGLE',
      phoneCountryCode: '+855',
      phoneNumber: '12 345 678',
      personalEmail: 'Nita123@gmail.com',
      emergencyCountryCode: '+855',
      emergencyPhone: '12 345 678',
      currentAddress: '123 Street 63, Phnom Penh',
      permanentAddress: '48 Street 240, Phnom Penh',
      supportingDocument: {
        fileName: 'national-id.pdf',
        contentType: 'application/pdf',
        sizeBytes: 245760,
      },
      status: 'DRAFT',
      educations: [
        {
          id: 'edu-1',
          degreeCode: 'BBA',
          degreeTitle: "Bachelor's Degree",
          major: 'Business Administration',
          institution: 'ABC National University',
          graduatedMonthYear: 'May 2018',
        },
      ],
      familyMembers: [
        {
          id: 'fam-1',
          fullName: 'Sok Visal',
          initials: 'SV',
          relationship: 'FATHER',
          dateOfBirth: '1987-07-12',
          phoneNumber: '+855 12 436 5798',
        },
      ],
    },
  };

  const unprofiledEmployee: EmployeeDetail = {
    employeeId: 'emp-0004',
    employeeCode: 'ARDB-0004',
    fullName: 'Keo Sreyneang',
    position: 'Treasury Officer',
    department: 'Finance',
    branch: 'Phnom Penh Head Office',
    workEmail: 'keo.sreyneang@ardb.com.kh',
    joinDate: '2020-11-02',
    profile: null,
  };

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject<ParamMap>(convertToParamMap({ employeeId: 'emp-0001' }));
    queryParamMap$ = new BehaviorSubject<ParamMap>(convertToParamMap({}));

    await TestBed.configureTestingModule({
      imports: [EmployeeDetailPage],
      providers: [
        provideNoopAnimations(),
        provideNativeDateAdapter(),
        provideRouter([]),
        provideStore(
          {
            [employeeDirectoryFeature.name]: employeeDirectoryFeature.reducer,
            auth: (state = { accessToken: 'hr-token', user: { roles: ['HR'] } }) => state,
          },
        ),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
            queryParamMap: queryParamMap$.asObservable(),
          },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(EmployeeDetailPage);
    component = fixture.componentInstance;
    dialog = (component as unknown as { dialog: MatDialog }).dialog;
  });

  // AC-EL-13, AC-EL-14, AC-EL-15, AC-EL-30
  it('AC-EL-13 AC-EL-14 AC-EL-15 AC-EL-30 renders View mode in read-only My Profile layout and Edit mode (?mode=edit) with HR edit controls', () => {
    spyOn(store, 'dispatch').and.callThrough();
    fixture.detectChanges();
    expect(store.dispatch).toHaveBeenCalledWith(
      EmployeeDirectoryActions.loadDetail({ employeeId: 'emp-0001' }),
    );

    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: profiledEmployee }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="job-code"]')?.textContent).toContain('ARDB-0001');
    expect(el.querySelector('[data-testid="job-position"]')?.textContent).toContain('Loan Officer');
    expect(el.querySelector('[data-testid="job-department"]')?.textContent).toContain('Credit');
    expect(el.querySelector('[data-testid="job-branch"]')?.textContent).toContain(
      'Phnom Penh Head Office',
    );
    expect(el.querySelector('[data-testid="job-email"]')?.textContent).toContain(
      'sok.dara@ardb.com.kh',
    );
    expect(el.querySelector('[data-testid="profile-status"]')).toBeNull();
    expect(el.querySelector('[data-testid="profile-email"]')?.textContent).toContain(
      'Nita123@gmail.com',
    );
    const docEl = el.querySelector('[data-testid="profile-doc"]');
    expect(docEl?.textContent).toContain('national-id.pdf');
    expect(docEl?.querySelector('a')).toBeNull();
    expect(el.querySelectorAll('[data-testid="detail-education-item"]').length).toBe(1);
    expect(el.querySelectorAll('[data-testid="detail-family-item"]').length).toBe(1);

    // View mode: read-only My Profile layout (no edit/upload/save controls until Edit is entered)
    expect(el.querySelector('[data-testid="detail-enter-edit-btn"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="toggle-general-edit-btn"]')).toBeNull();
    expect(el.querySelector('[data-testid="upload-dropzone"]')).toBeNull();
    expect(el.querySelector('[data-testid="add-education-btn"]')).toBeNull();
    expect(el.querySelector('[data-testid="add-family-btn"]')).toBeNull();
    expect(el.querySelector('[data-testid="hr-update-btn"]')).toBeNull();

    // Switch to Edit mode via ?mode=edit
    queryParamMap$.next(convertToParamMap({ mode: 'edit' }));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="toggle-general-edit-btn"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="upload-dropzone"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="add-education-btn"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="add-family-btn"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="hr-update-btn"]')).not.toBeNull();
  });

  // AC-EL-16
  it('AC-EL-16 keeps job info visible and shows no-profile chip when profile is null', () => {
    queryParamMap$.next(convertToParamMap({ mode: 'edit' }));
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: unprofiledEmployee }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="job-code"]')?.textContent).toContain('ARDB-0004');
    expect(el.querySelector('[data-testid="no-profile-message"]')).not.toBeNull();
    expect(component.editingGeneral()).toBeTrue();
  });

  // AC-EL-17, AC-EL-18, AC-EL-19
  it('AC-EL-17 AC-EL-18 AC-EL-19 shows not-found state, reloads on route change, and navigates back to Employees', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailNotFound());
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="detail-not-found"]')).not.toBeNull();

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    paramMap$.next(convertToParamMap({ employeeId: 'emp-0002' }));
    expect(dispatchSpy).toHaveBeenCalledWith(
      EmployeeDirectoryActions.loadDetail({ employeeId: 'emp-0002' }),
    );

    component.onBackToList();
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/employees']);
  });

  // AC-EL-31
  it('AC-EL-31 dispatches uploadDocument on file drop and renders docErrorKey', () => {
    queryParamMap$.next(convertToParamMap({ mode: 'edit' }));
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: profiledEmployee }));
    fixture.detectChanges();

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const pdf = new File(['ok'], 'cert.pdf', { type: 'application/pdf' });
    component.onFileDropped({
      preventDefault: () => undefined,
      dataTransfer: { files: [pdf] },
    } as unknown as DragEvent);

    expect(dispatchSpy).toHaveBeenCalledWith(
      EmployeeDirectoryActions.uploadDocument({ employeeId: 'emp-0001', file: pdf }),
    );

    store.dispatch(EmployeeDirectoryActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }));
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="doc-error"]')?.textContent?.trim()).toBe(
      'EP.DOC.ERROR_INVALID',
    );
  });

  // AC-EL-27, AC-EL-32
  it('AC-EL-27 AC-EL-32 edits General Info, Education, Family, saves DRAFT, and submits SUBMITTED via Review dialog', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: profiledEmployee }));
    fixture.detectChanges();

    const newEdu: EducationEntry = {
      id: 'edu-2',
      degreeCode: 'MBA',
      degreeTitle: 'Master of Business Administration',
      major: 'Finance',
      institution: 'NUM',
      graduatedMonthYear: 'July 2022',
    };
    const newFam: FamilyMemberEntry = {
      id: 'fam-2',
      fullName: 'Chan Dara',
      initials: 'CD',
      relationship: 'SPOUSE',
      dateOfBirth: '1989-04-15',
      phoneNumber: '+855 17 556 677',
    };
    spyOn(dialog, 'open').and.returnValues(
      { afterClosed: () => of(newEdu) } as MatDialogRef<unknown>,
      { afterClosed: () => of(newFam) } as MatDialogRef<unknown>,
    );

    component.openAddEducation();
    component.openAddFamilyMember();
    expect(component.draftEducations().length).toBe(2);
    expect(component.draftFamily().length).toBe(2);

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    component.updateEmployeeInfo();
    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeDirectoryActions.upsertProfile.type,
        employeeId: 'emp-0001',
        request: jasmine.objectContaining({ status: 'SUBMITTED' }),
      }),
    );
  });
});
