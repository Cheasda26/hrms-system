import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, ParamMap, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

import { EmployeeDetailPage } from './employee-detail.page';
import { EmployeeDirectoryActions } from './store/employee-directory.actions';
import { EmployeeDetail } from './store/employee-directory.models';
import { employeeDirectoryFeature } from './store/employee-directory.reducer';

describe('EmployeeDetailPage', () => {
  let fixture: ComponentFixture<EmployeeDetailPage>;
  let store: Store;
  let router: Router;
  let paramMap$: BehaviorSubject<ParamMap>;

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

    await TestBed.configureTestingModule({
      imports: [EmployeeDetailPage],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideStore({ [employeeDirectoryFeature.name]: employeeDirectoryFeature.reducer }),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMap$.asObservable() },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(EmployeeDetailPage);
  });

  // AC-EL-13, AC-EL-14, AC-EL-15
  it('AC-EL-13 AC-EL-14 AC-EL-15 renders job info, read-only profile sections, status badge, and doc fileName/size with no download link', () => {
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
    expect(el.querySelector('[data-testid="job-join-date"]')?.textContent).toContain(
      '15 March 2021',
    );

    // AC-EL-14: read-only general, education, family cards (no inputs or edit/delete buttons)
    expect(el.querySelector('[data-testid="readonly-general-card"]')?.textContent).toContain(
      'Nita123@gmail.com',
    );
    expect(el.querySelectorAll('[data-testid="readonly-education-item"]').length).toBe(1);
    expect(el.querySelectorAll('[data-testid="readonly-family-item"]').length).toBe(1);
    expect(el.querySelectorAll('input, textarea, mat-select').length).toBe(0);

    // AC-EL-15: status badge + supporting document fileName & size without download link
    expect(el.querySelector('[data-testid="profile-status-chip"]')?.textContent?.trim()).toBe(
      'EL.STATUS.DRAFT',
    );
    const docSummary = el.querySelector('[data-testid="readonly-doc-summary"]');
    expect(docSummary?.textContent).toContain('national-id.pdf');
    expect(docSummary?.textContent).toContain('240 KB');
    expect(docSummary?.querySelector('a')).toBeNull();
  });

  // AC-EL-16
  it('AC-EL-16 still shows job information and translated No profile details yet message when profile is null', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: unprofiledEmployee }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="job-info-card"]')?.textContent).toContain(
      'Keo Sreyneang',
    );
    expect(el.querySelector('[data-testid="no-profile-card"]')?.textContent?.trim()).toBe(
      'EL.DETAIL.NO_PROFILE',
    );
    expect(el.querySelector('[data-testid="readonly-general-card"]')).toBeNull();
  });

  // AC-EL-17
  it('AC-EL-17 displays translated Employee not found message and link back to list when employeeId does not exist', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailNotFound());
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="employee-not-found"]')?.textContent).toContain(
      'EL.DETAIL.NOT_FOUND',
    );
    const backLink = el.querySelector('[data-testid="not-found-back-link"]');
    expect(backLink?.getAttribute('href')).toBe('/self-service/employees');
  });

  // AC-EL-18, AC-EL-19
  it('AC-EL-18 AC-EL-19 clears previous employee data when route changes to a different employee and navigates back keeping list state', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.setSearch({ search: 'Sok' }));
    store.dispatch(EmployeeDirectoryActions.setDepartment({ department: 'Credit' }));
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: profiledEmployee }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="employee-detail-view"]')).not.toBeNull();

    // AC-EL-19: switching to another employee clears previous data immediately
    paramMap$.next(convertToParamMap({ employeeId: 'emp-0004' }));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="employee-detail-view"]')).toBeNull();
    expect(el.querySelector('[data-testid="detail-progress"]')).not.toBeNull();

    // AC-EL-18: Back button navigates to the employee directory while list state remains in store
    (el.querySelector('[data-testid="detail-back-btn"]') as HTMLButtonElement).click();
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/employees']);
    expect(store.selectSignal(employeeDirectoryFeature.selectSearch)()).toBe('Sok');
    expect(store.selectSignal(employeeDirectoryFeature.selectDepartment)()).toBe('Credit');
  });

  it('AC-EL-13 shows the translated selection prompt when no employee is selected, even if stale detail exists', () => {
    paramMap$.next(convertToParamMap({}));
    spyOn(store, 'dispatch').and.callThrough();
    fixture.detectChanges();

    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: profiledEmployee }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="employee-detail-view"]')).toBeNull();
    expect(el.querySelector('[data-testid="detail-back-btn"]')).toBeNull();
    expect(store.dispatch).not.toHaveBeenCalledWith(
      jasmine.objectContaining({ type: EmployeeDirectoryActions.loadDetail.type }),
    );
  });

  // AC-EL-27
  it('AC-EL-27 toggles profile edit mode from button/3-dot menu and dispatches upsertProfile on Save', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: unprofiledEmployee }));
    fixture.detectChanges();

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    (
      fixture.nativeElement.querySelector('[data-testid="detail-edit-profile-btn"]') as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.editingProfile()).toBeTrue();
    comp.profileForm.patchValue({
      maritalStatus: 'SINGLE',
      phoneNumber: '12 888 777',
      personalEmail: 'keo.personal@gmail.com',
      emergencyPhone: '16 222 333',
      currentAddress: 'Phnom Penh',
      permanentAddress: 'Phnom Penh',
      status: 'SUBMITTED',
    });
    comp.saveProfile();

    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeDirectoryActions.upsertProfile.type,
        employeeId: 'emp-0004',
      }),
    );
    expect(comp.editingProfile()).toBeFalse();
  });
});
