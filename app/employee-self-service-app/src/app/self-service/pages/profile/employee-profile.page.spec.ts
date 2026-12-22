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

  beforeEach(async () => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    router.navigate.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [EmployeeProfilePage],
      providers: [
        provideNoopAnimations(),
        provideNativeDateAdapter(),
        provideStore({ [employeeProfileFeature.name]: employeeProfileFeature.reducer }),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(EmployeeProfilePage);
    component = fixture.componentInstance;
    dialog = (component as unknown as { dialog: MatDialog }).dialog;
  });

  // AC-EP-01, AC-EP-06, AC-EP-09
  it('AC-EP-01 AC-EP-06 AC-EP-09 dispatches load on init and renders General Info, Education cards, and Family cards', () => {
    spyOn(store, 'dispatch').and.callThrough();
    fixture.detectChanges();

    expect(store.dispatch).toHaveBeenCalledWith(EmployeeProfileActions.load());

    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    expect(component.form.getRawValue().personalEmail).toBe('Nita123@gmail.com');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('[data-testid="education-card"]').length).toBe(1);
    expect(el.querySelector('[data-testid="education-badge"]')?.textContent?.trim()).toBe('BBA');
    expect(el.querySelectorAll('[data-testid="family-card"]').length).toBe(1);
    expect(el.querySelector('[data-testid="family-initials"]')?.textContent?.trim()).toBe('SV');
  });

  // AC-EP-03
  it('AC-EP-03 blocks submission and displays mat-error when personalEmail or required fields are invalid', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    spyOn(store, 'dispatch').and.callThrough();
    const openSpy = spyOn(dialog, 'open');

    component.form.controls.personalEmail.setValue('not-an-email');
    component.form.controls.phoneNumber.setValue('');
    component.reviewAndSubmit();
    fixture.detectChanges();

    expect(openSpy).not.toHaveBeenCalled();
    expect(store.dispatch).not.toHaveBeenCalledWith(
      jasmine.objectContaining({ type: EmployeeProfileActions.save.type }),
    );
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="email-error"]')).not.toBeNull();
  });

  // AC-EP-04, AC-EP-05
  it('AC-EP-04 AC-EP-05 dispatches uploadDocument on file drop and renders attached chip or docErrorKey mat-error', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="attached-doc-chip"]')?.textContent).toContain(
      'national-id.pdf',
    );

    spyOn(store, 'dispatch').and.callThrough();
    const pdf = new File(['ok'], 'cert.pdf', { type: 'application/pdf' });
    component.onFileDropped({
      preventDefault: () => undefined,
      dataTransfer: { files: [pdf] },
    } as unknown as DragEvent);

    expect(store.dispatch).toHaveBeenCalledWith(
      EmployeeProfileActions.uploadDocument({ file: pdf }),
    );

    store.dispatch(EmployeeProfileActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="doc-error"]')?.textContent?.trim()).toBe(
      'EP.DOC.ERROR_INVALID',
    );
  });

  // AC-EP-07, AC-EP-08
  it('AC-EP-07 AC-EP-08 adds, edits, and deletes Education entries via MatDialog and NgRx store', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const newEdu: EducationEntry = {
      id: 'edu-2',
      degreeCode: 'MBA',
      degreeTitle: 'Master of Business Administration',
      major: 'Finance',
      institution: 'National University of Management',
      graduatedMonthYear: 'June 2021',
    };
    spyOn(dialog, 'open').and.returnValues(
      { afterClosed: () => of(newEdu) } as MatDialogRef<unknown>,
      {
        afterClosed: () => of({ ...newEdu, degreeTitle: 'Executive MBA' }),
      } as MatDialogRef<unknown>,
    );

    component.openAddEducation();
    fixture.detectChanges();
    expect(component.profile()?.educations.length).toBe(2);

    component.openEditEducation(newEdu);
    fixture.detectChanges();
    expect(component.profile()?.educations[1].degreeTitle).toBe('Executive MBA');

    component.removeEducation('edu-2');
    fixture.detectChanges();
    expect(component.profile()?.educations.length).toBe(1);
  });

  // AC-EP-10, AC-EP-11
  it('AC-EP-10 AC-EP-11 adds, edits, and deletes Family members via MatDialog and NgRx store', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const newMember: FamilyMemberEntry = {
      id: 'fam-2',
      fullName: 'Chan Sreyneang',
      initials: 'CS',
      relationship: 'MOTHER',
      dateOfBirth: '1988-11-18',
      phoneNumber: '+855 21 346 5789',
    };
    spyOn(dialog, 'open').and.returnValues(
      { afterClosed: () => of(newMember) } as MatDialogRef<unknown>,
      {
        afterClosed: () => of({ ...newMember, phoneNumber: '+855 99 000 111' }),
      } as MatDialogRef<unknown>,
    );

    component.openAddFamilyMember();
    fixture.detectChanges();
    expect(component.profile()?.familyMembers.length).toBe(2);

    component.openEditFamilyMember(newMember);
    fixture.detectChanges();
    expect(component.profile()?.familyMembers[1].phoneNumber).toBe('+855 99 000 111');

    component.removeFamilyMember('fam-2');
    fixture.detectChanges();
    expect(component.profile()?.familyMembers.length).toBe(1);
  });

  // AC-EP-12, AC-EP-13, AC-EP-14
  it('AC-EP-12 AC-EP-13 AC-EP-14 saves DRAFT, confirms SUBMITTED via Review dialog, and navigates back to /self-service/home', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeProfileActions.loadSuccess({ data: seededProfile }));
    fixture.detectChanges();

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    // AC-EP-12: Save Draft
    component.saveDraft();
    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeProfileActions.save.type,
        request: jasmine.objectContaining({ status: 'DRAFT', personalEmail: 'Nita123@gmail.com' }),
      }),
    );

    // AC-EP-13: Review and Submit
    spyOn(dialog, 'open').and.returnValue({
      afterClosed: () => of(true),
    } as MatDialogRef<unknown>);
    component.reviewAndSubmit();
    expect(dispatchSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        type: EmployeeProfileActions.save.type,
        request: jasmine.objectContaining({
          status: 'SUBMITTED',
          personalEmail: 'Nita123@gmail.com',
        }),
      }),
    );

    // AC-EP-14: Back to previous
    component.goBack();
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/home']);
  });
});
