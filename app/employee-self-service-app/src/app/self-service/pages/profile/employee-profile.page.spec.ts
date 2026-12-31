import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { EmployeeProfilePage } from './employee-profile.page';
import { EmployeeProfileActions } from './store/employee-profile.actions';
import {
  EducationEntry,
  EmployeeProfileResponse,
  FamilyMemberEntry,
} from './store/employee-profile.models';
import { employeeProfileFeature } from './store/employee-profile.reducer';

describe('EmployeeProfilePage', () => {
  let fixture: ComponentFixture<EmployeeProfilePage>;
  let component: EmployeeProfilePage;
  let store: Store;
  let router: jasmine.SpyObj<Router>;
  let dialog: MatDialog;

  const seededProfile: EmployeeProfileResponse = {
    employeeId: 'emp-0001',
    employeeCode: 'ARDB-0001',
    fullName: 'Sok Dara',
    position: 'Loan Officer',
    department: 'Credit',
    branch: 'Phnom Penh Head Office',
    workEmail: 'sok.dara@ardb.com.kh',
    joinDate: '2021-03-15',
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
      sizeBytes: 102400,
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
  };

  async function setup(roles: string[] = ['EMPLOYEE']) {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    router.navigate.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [EmployeeProfilePage],
      providers: [
        provideNoopAnimations(),
        provideNativeDateAdapter(),
        provideStore({
          [employeeProfileFeature.name]: employeeProfileFeature.reducer,
          auth: (state = { accessToken: 'tok', user: { roles } }) => state,
        }),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(EmployeeProfilePage);
    component = fixture.componentInstance;
    dialog = (component as unknown as { dialog: MatDialog }).dialog;
  }

  // AC-EP-01, AC-EP-06, AC-EP-09
  it('AC-EP-01 AC-EP-06 AC-EP-09 dispatches load on init and renders Job Info, General Info, Education, and Family cards', async () => {
    await setup(['EMPLOYEE']);
    spyOn(store, 'dispatch').and.callThrough();
    fixture.detectChanges();

    expect(store.dispatch).toHaveBeenCalledWith(EmployeeProfileActions.load());

    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="profile-job-code"]')?.textContent?.trim()).toBe(
      'ARDB-0001',
    );
    expect(component.form.getRawValue().personalEmail).toBe('Nita123@gmail.com');
    expect(el.querySelectorAll('[data-testid="education-card"]').length).toBe(1);
    expect(el.querySelector('[data-testid="education-badge"]')?.textContent?.trim()).toBe('BBA');
    expect(el.querySelectorAll('[data-testid="family-card"]').length).toBe(1);
    expect(el.querySelector('[data-testid="family-initials"]')?.textContent?.trim()).toBe('SV');
  });

  // AC-EP-03, AC-EP-04, AC-EP-05
  it('AC-EP-03 AC-EP-04 AC-EP-05 validates inputs, dispatches uploadDocument on drop, and shows docErrorKey', async () => {
    await setup(['EMPLOYEE']);
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="attached-doc-chip"]')?.textContent).toContain(
      'national-id.pdf',
    );

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const pdf = new File(['ok'], 'cert.pdf', { type: 'application/pdf' });
    component.onFileDropped({
      preventDefault: () => undefined,
      dataTransfer: { files: [pdf] },
    } as unknown as DragEvent);
    expect(dispatchSpy).toHaveBeenCalledWith(EmployeeProfileActions.uploadDocument({ file: pdf }));

    store.dispatch(EmployeeProfileActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="doc-error"]')?.textContent?.trim()).toBe(
      'EP.DOC.ERROR_INVALID',
    );

    const openSpy = spyOn(dialog, 'open');
    component.form.controls.personalEmail.setValue('not-an-email');
    component.reviewAndSubmit();
    fixture.detectChanges();
    expect(openSpy).not.toHaveBeenCalled();
    expect(el.querySelector('[data-testid="email-error"]')).not.toBeNull();
  });

  // AC-EP-07, AC-EP-08, AC-EP-10, AC-EP-11, AC-EP-12, AC-EP-13, AC-EP-14
  it('AC-EP-07 AC-EP-08 AC-EP-10 AC-EP-11 AC-EP-12 AC-EP-13 AC-EP-14 shows Save Draft and Submit for Review for normal employee', async () => {
    await setup(['EMPLOYEE']);
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="save-draft-btn"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="review-submit-btn"]')?.textContent).toContain(
      'EP.ACTIONS.SUBMIT_REVIEW',
    );
    expect(el.querySelector('[data-testid="hr-update-btn"]')).toBeNull();

    const newEdu: EducationEntry = {
      id: 'edu-2',
      degreeCode: 'MBA',
      degreeTitle: 'Master',
      major: 'Finance',
      institution: 'NUM',
      graduatedMonthYear: 'June 2021',
    };
    const newFam: FamilyMemberEntry = {
      id: 'fam-2',
      fullName: 'Chan Sreyneang',
      initials: 'CS',
      relationship: 'MOTHER',
      dateOfBirth: '1988-11-18',
      phoneNumber: '+855 21 346 5789',
    };
    spyOn(dialog, 'open').and.returnValues(
      { afterClosed: () => of(newEdu) } as MatDialogRef<unknown>,
      { afterClosed: () => of(newFam) } as MatDialogRef<unknown>,
      { afterClosed: () => of(true) } as MatDialogRef<unknown>,
    );

    component.openAddEducation();
    component.openAddFamilyMember();
    expect(component.profile()?.educations.length).toBe(2);
    expect(component.profile()?.familyMembers.length).toBe(2);

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    component.saveDraft();
    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeProfileActions.save.type,
        request: jasmine.objectContaining({ status: 'DRAFT' }),
      }),
    );

    component.reviewAndSubmit();
    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeProfileActions.save.type,
        request: jasmine.objectContaining({ status: 'SUBMITTED' }),
      }),
    );

    component.goBack();
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/home']);
  });

  // HR role on My Profile: Update button directly
  it('shows Update button directly for HR users without Save Draft / Submit for Review', async () => {
    await setup(['HR']);
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="hr-update-btn"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="save-draft-btn"]')).toBeNull();
    expect(el.querySelector('[data-testid="review-submit-btn"]')).toBeNull();

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    component.updateDirectly();
    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeProfileActions.save.type,
        request: jasmine.objectContaining({ status: 'SUBMITTED' }),
      }),
    );
  });
});
