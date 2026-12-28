import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PageEvent } from '@angular/material/paginator';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { EmployeeListPage } from './employee-list.page';
import { EmployeeDirectoryApiService } from './employee-directory-api.service';
import { EmployeeDirectoryActions } from './store/employee-directory.actions';
import {
  EmployeeDetail,
  EmployeePageResponse,
  SaveEmployeeJobRequest,
} from './store/employee-directory.models';
import { employeeDirectoryFeature } from './store/employee-directory.reducer';

describe('EmployeeListPage', () => {
  let fixture: ComponentFixture<EmployeeListPage>;
  let component: EmployeeListPage;
  let store: Store;
  let router: jasmine.SpyObj<Router>;
  let api: jasmine.SpyObj<EmployeeDirectoryApiService>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  const sampleDetail: EmployeeDetail = {
    employeeId: 'emp-0001',
    employeeCode: 'ARDB-0001',
    fullName: 'Sok Dara',
    position: 'Loan Officer',
    department: 'Credit',
    branch: 'Phnom Penh Head Office',
    workEmail: 'sok.dara@ardb.com.kh',
    joinDate: '2021-03-15',
    profile: null,
  };

  const samplePage: EmployeePageResponse = {
    items: [
      {
        employeeId: 'emp-0001',
        employeeCode: 'ARDB-0001',
        fullName: 'Sok Dara',
        position: 'Loan Officer',
        department: 'Credit',
        branch: 'Phnom Penh Head Office',
      },
      {
        employeeId: 'hr-0001',
        employeeCode: 'ARDB-0002',
        fullName: 'Chan Bopha',
        position: 'HR Specialist',
        department: 'Human Resources',
        branch: 'Phnom Penh Head Office',
      },
    ],
    page: 0,
    size: 10,
    totalElements: 16,
    totalPages: 2,
  };

  beforeEach(async () => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    router.navigate.and.returnValue(Promise.resolve(true));
    api = jasmine.createSpyObj<EmployeeDirectoryApiService>('EmployeeDirectoryApiService', [
      'getEmployeeDetail',
    ]);
    api.getEmployeeDetail.and.returnValue(of(sampleDetail));
    snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

    await TestBed.configureTestingModule({
      imports: [EmployeeListPage],
      providers: [
        provideNoopAnimations(),
        provideStore({ [employeeDirectoryFeature.name]: employeeDirectoryFeature.reducer }),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        { provide: EmployeeDirectoryApiService, useValue: api },
        { provide: MatSnackBar, useValue: snackBar },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(EmployeeListPage);
    component = fixture.componentInstance;
  });

  // AC-EL-01, AC-EL-02, AC-EL-11
  it('AC-EL-01 AC-EL-02 AC-EL-11 dispatches enterList and renders the job-summary table, count, and filters', () => {
    spyOn(store, 'dispatch').and.callThrough();
    fixture.detectChanges();
    expect(store.dispatch).toHaveBeenCalledWith(EmployeeDirectoryActions.enterList());

    store.dispatch(
      EmployeeDirectoryActions.loadFiltersSuccess({
        response: {
          departments: ['Credit', 'Human Resources'],
          branches: ['Battambang Branch', 'Phnom Penh Head Office'],
        },
      }),
    );
    store.dispatch(EmployeeDirectoryActions.loadListSuccess({ response: samplePage }));
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const rows = el.querySelectorAll('[data-testid="employee-row"]');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('ARDB-0001');
    expect(rows[0].textContent).toContain('Sok Dara');
    expect(rows[0].textContent).toContain('Loan Officer');
    expect(rows[0].textContent).toContain('Credit');
    expect(rows[0].textContent).toContain('Phnom Penh Head Office');
    expect(component.totalElements()).toBe(16);
    expect(component.departments()).toEqual(['Credit', 'Human Resources']);
    expect(component.branches()).toEqual(['Battambang Branch', 'Phnom Penh Head Office']);
  });

  // AC-EL-03
  it('AC-EL-03 dispatches setPage when MatPaginator page or pageSize (10, 25, 50) changes', () => {
    fixture.detectChanges();
    spyOn(store, 'dispatch').and.callThrough();

    component.onPageChange({ pageIndex: 1, pageSize: 25, length: 16 } as PageEvent);
    expect(store.dispatch).toHaveBeenCalledWith(
      EmployeeDirectoryActions.setPage({ page: 1, size: 25 }),
    );
  });

  // AC-EL-04, AC-EL-05, AC-EL-06
  it('AC-EL-04 AC-EL-05 AC-EL-06 renders progress bar while loading, empty message when 0 matches, and error + Retry button on failure', () => {
    fixture.detectChanges();

    // AC-EL-04: loading progress bar
    store.dispatch(EmployeeDirectoryActions.loadList());
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="list-progress"]')).not.toBeNull();

    // AC-EL-05: empty message
    store.dispatch(
      EmployeeDirectoryActions.loadListSuccess({
        response: { items: [], page: 0, size: 10, totalElements: 0, totalPages: 0 },
      }),
    );
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="list-progress"]')).toBeNull();
    expect(el.querySelector('[data-testid="empty-employees"]')?.textContent?.trim()).toBe(
      'EL.LIST.EMPTY',
    );

    // AC-EL-06: error message + Retry
    store.dispatch(EmployeeDirectoryActions.loadListFailure({ errorKey: 'EL.LIST.ERROR' }));
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="list-error"]')?.textContent).toContain('EL.LIST.ERROR');

    spyOn(store, 'dispatch').and.callThrough();
    (el.querySelector('[data-testid="retry-list-btn"]') as HTMLButtonElement).click();
    expect(store.dispatch).toHaveBeenCalledWith(EmployeeDirectoryActions.loadList());
  });

  // AC-EL-07, AC-EL-08, AC-EL-09, AC-EL-10
  it('AC-EL-07 AC-EL-08 AC-EL-09 AC-EL-10 dispatches search, department, branch actions (resetting page to 0) and Clear action', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 2, size: 10 }));

    const searchInput = fixture.nativeElement.querySelector(
      '[data-testid="employee-search-input"]',
    ) as HTMLInputElement;
    searchInput.value = 'Sok';
    searchInput.dispatchEvent(new Event('input'));
    expect(component.search()).toBe('Sok');
    expect(component.page()).toBe(0);

    component.onDepartmentChange('Credit');
    component.onBranchChange('Battambang Branch');
    expect(component.department()).toBe('Credit');
    expect(component.branch()).toBe('Battambang Branch');
    expect(component.page()).toBe(0);

    (fixture.nativeElement.querySelector('[data-testid="clear-filters-btn"]') as HTMLButtonElement).click();
    expect(component.search()).toBe('');
    expect(component.department()).toBe('');
    expect(component.branch()).toBe('');
    expect(component.page()).toBe(0);
  });

  // AC-EL-12
  it('AC-EL-12 navigates to /self-service/employees/:employeeId on row click or Enter key', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadListSuccess({ response: samplePage }));
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll(
      '[data-testid="employee-row"]',
    ) as NodeListOf<HTMLTableRowElement>;
    rows[0].click();
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/employees', 'emp-0001']);

    rows[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/employees', 'hr-0001']);
  });

  // AC-EL-24, AC-EL-25, AC-EL-26
  it('AC-EL-24 AC-EL-25 AC-EL-26 dispatches createEmployee, updateEmployee, and deleteEmployee via Add button and 3-dot CRUD menu dialogs', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.loadListSuccess({ response: samplePage }));
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll('[data-testid="employee-row-menu-btn"]').length,
    ).toBe(2);

    const dialog = (component as unknown as { dialog: MatDialog }).dialog;
    const jobPayload: SaveEmployeeJobRequest = {
      employeeCode: 'ARDB-0099',
      fullName: 'Chea Sopheak',
      position: 'Credit Officer',
      department: 'Credit',
      branch: 'Phnom Penh Head Office',
      workEmail: 'chea.sopheak@ardb.com.kh',
      joinDate: '2024-01-15',
    };

    spyOn(dialog, 'open').and.returnValues(
      { afterClosed: () => of(jobPayload) } as MatDialogRef<unknown>,
      { afterClosed: () => of(jobPayload) } as MatDialogRef<unknown>,
      { afterClosed: () => of(true) } as MatDialogRef<unknown>,
    );
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    // AC-EL-24: + Add Employee
    component.openCreateEmployee();
    expect(dispatchSpy).toHaveBeenCalledWith(
      EmployeeDirectoryActions.createEmployee({ request: jobPayload }),
    );

    // AC-EL-25: 3-dot Edit Job Info
    component.openEditEmployee(samplePage.items[0]);
    expect(api.getEmployeeDetail).toHaveBeenCalledWith('emp-0001');
    expect(dialog.open).toHaveBeenCalledWith(
      jasmine.any(Function),
      jasmine.objectContaining({
        data: {
          mode: 'edit',
          initial: {
            employeeCode: 'ARDB-0001',
            fullName: 'Sok Dara',
            position: 'Loan Officer',
            department: 'Credit',
            branch: 'Phnom Penh Head Office',
            workEmail: 'sok.dara@ardb.com.kh',
            joinDate: '2021-03-15',
          },
        },
      }),
    );
    expect(dispatchSpy).toHaveBeenCalledWith(
      EmployeeDirectoryActions.updateEmployee({
        employeeId: 'emp-0001',
        request: jobPayload,
      }),
    );

    // AC-EL-26: 3-dot Delete Employee
    component.confirmDeleteEmployee(samplePage.items[0]);
    expect(dispatchSpy).toHaveBeenCalledWith(
      EmployeeDirectoryActions.deleteEmployee({ employeeId: 'emp-0001' }),
    );
  });

  it('AC-EL-25 reports detail-load failure without opening an edit form with invented field values', () => {
    api.getEmployeeDetail.and.returnValue(throwError(() => new Error('network down')));
    const dialog = (component as unknown as { dialog: MatDialog }).dialog;
    spyOn(dialog, 'open');

    component.openEditEmployee(samplePage.items[0]);

    expect(dialog.open).not.toHaveBeenCalled();
    expect(snackBar.open).toHaveBeenCalledWith('EL.DETAIL.ERROR', undefined, { duration: 3500 });
  });
});
