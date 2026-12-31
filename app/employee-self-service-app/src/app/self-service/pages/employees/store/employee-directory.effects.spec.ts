import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { Store, provideStore } from '@ngrx/store';
import { of, throwError } from 'rxjs';

import { EmployeeDirectoryApiService } from '../employee-directory-api.service';
import { EmployeeDirectoryActions } from './employee-directory.actions';
import { EmployeeDirectoryEffects } from './employee-directory.effects';
import { EmployeeDetail, EmployeePageResponse } from './employee-directory.models';
import {
  employeeDirectoryFeature,
  initialEmployeeDirectoryState,
} from './employee-directory.reducer';

describe('EmployeeDirectoryEffects & employeeDirectoryFeature', () => {
  let api: jasmine.SpyObj<EmployeeDirectoryApiService>;
  let store: Store;
  let router: jasmine.SpyObj<Router>;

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
    ],
    page: 0,
    size: 10,
    totalElements: 1,
    totalPages: 1,
  };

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

  beforeEach(() => {
    api = jasmine.createSpyObj<EmployeeDirectoryApiService>('EmployeeDirectoryApiService', [
      'listEmployees',
      'getFilters',
      'getEmployeeDetail',
      'uploadEmployeeDocument',
      'deleteEmployee',
    ]);
    api.listEmployees.and.callFake((query) =>
      of({ ...samplePage, page: query.page, size: query.size }),
    );
    api.getFilters.and.returnValue(
      of({
        departments: ['Credit', 'Human Resources'],
        branches: ['Battambang Branch', 'Phnom Penh Head Office'],
      }),
    );
    api.getEmployeeDetail.and.returnValue(of(sampleDetail));
    api.deleteEmployee.and.returnValue(of(void 0));
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    router.navigate.and.returnValue(Promise.resolve(true));

    TestBed.configureTestingModule({
      providers: [
        provideStore({ [employeeDirectoryFeature.name]: employeeDirectoryFeature.reducer }),
        provideEffects(EmployeeDirectoryEffects),
        { provide: EmployeeDirectoryApiService, useValue: api },
        { provide: Router, useValue: router },
      ],
    });
    store = TestBed.inject(Store);
  });

  // AC-EL-07, AC-EL-09
  it('AC-EL-07 AC-EL-09 waits 300 ms after the last search keystroke, resets page to 0, and calls listEmployees once', fakeAsync(() => {
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 2, size: 10 }));
    api.listEmployees.calls.reset();

    store.dispatch(EmployeeDirectoryActions.setSearch({ search: 'So' }));
    tick(200);
    store.dispatch(EmployeeDirectoryActions.setSearch({ search: 'Sok' }));
    tick(299);
    expect(api.listEmployees).not.toHaveBeenCalled();

    tick(1);
    expect(api.listEmployees).toHaveBeenCalledTimes(1);
    expect(api.listEmployees).toHaveBeenCalledWith({
      search: 'Sok',
      department: '',
      branch: '',
      page: 0,
      size: 10,
    });
  }));

  // AC-EL-08, AC-EL-09, AC-EL-10
  it('AC-EL-08 AC-EL-09 AC-EL-10 combines department/branch filters, resets page to 0, and clears all filters on Clear', () => {
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 1, size: 10 }));
    store.dispatch(EmployeeDirectoryActions.setDepartment({ department: 'Credit' }));
    store.dispatch(EmployeeDirectoryActions.setBranch({ branch: 'Battambang Branch' }));

    expect(api.listEmployees).toHaveBeenCalledWith({
      search: '',
      department: 'Credit',
      branch: 'Battambang Branch',
      page: 0,
      size: 10,
    });

    api.listEmployees.calls.reset();
    store.dispatch(EmployeeDirectoryActions.clearFilters());
    expect(api.listEmployees).toHaveBeenCalledTimes(1);
    expect(api.listEmployees).toHaveBeenCalledWith({
      search: '',
      department: '',
      branch: '',
      page: 0,
      size: 10,
    });
  });

  // AC-EL-11, AC-EL-18
  it('AC-EL-11 AC-EL-18 enterList loads filters and list once, and preserves search/filters/page when returning via Back', () => {
    store.dispatch(EmployeeDirectoryActions.enterList());
    expect(api.getFilters).toHaveBeenCalledTimes(1);
    expect(api.listEmployees).toHaveBeenCalledTimes(1);
    expect(store.selectSignal(employeeDirectoryFeature.selectDepartments)()).toEqual([
      'Credit',
      'Human Resources',
    ]);

    store.dispatch(EmployeeDirectoryActions.setDepartment({ department: 'Credit' }));
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 1, size: 10 }));
    api.getFilters.calls.reset();
    api.listEmployees.calls.reset();

    // Returning from detail page via Back dispatches enterList() while listLoaded & filtersLoaded are true
    store.dispatch(EmployeeDirectoryActions.enterList());
    expect(api.getFilters).not.toHaveBeenCalled();
    expect(api.listEmployees).not.toHaveBeenCalled();
    expect(store.selectSignal(employeeDirectoryFeature.selectDepartment)()).toBe('Credit');
    expect(store.selectSignal(employeeDirectoryFeature.selectPage)()).toBe(1);
  });

  it('AC-EL-18 preserves search, both filters, page size and page across detail selection and returning to the list', () => {
    store.dispatch(EmployeeDirectoryActions.setSearch({ search: 'Sok' }));
    store.dispatch(EmployeeDirectoryActions.setDepartment({ department: 'Credit' }));
    store.dispatch(EmployeeDirectoryActions.setBranch({ branch: 'Battambang Branch' }));
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 2, size: 10 }));
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 0, size: 25 }));
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 2, size: 25 }));
    store.dispatch(
      EmployeeDirectoryActions.loadListSuccess({
        response: { ...samplePage, page: 2, size: 25 },
      }),
    );

    store.dispatch(EmployeeDirectoryActions.loadDetail({ employeeId: 'emp-0001' }));
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: sampleDetail }));
    store.dispatch(EmployeeDirectoryActions.enterList());

    const state = store.selectSignal(employeeDirectoryFeature.selectEmployeeDirectoryState)();
    expect(state.search).toBe('Sok');
    expect(state.department).toBe('Credit');
    expect(state.branch).toBe('Battambang Branch');
    expect(state.page).toBe(2);
    expect(state.size).toBe(25);
  });

  // AC-EL-06
  it('AC-EL-06 stores translated listErrorKey when list request fails and reloads on Retry', () => {
    api.listEmployees.and.returnValue(throwError(() => new Error('network down')));
    store.dispatch(EmployeeDirectoryActions.loadList());
    expect(store.selectSignal(employeeDirectoryFeature.selectListErrorKey)()).toBe('EL.LIST.ERROR');

    api.listEmployees.and.callFake((query) =>
      of({ ...samplePage, page: query.page, size: query.size }),
    );
    store.dispatch(EmployeeDirectoryActions.loadList());
    expect(store.selectSignal(employeeDirectoryFeature.selectListErrorKey)()).toBeNull();
    expect(store.selectSignal(employeeDirectoryFeature.selectItems)().length).toBe(1);
  });

  // AC-EL-17, AC-EL-19
  it('AC-EL-17 AC-EL-19 clears previous selectedEmployee immediately on loadDetail and flags 404 detailNotFound', () => {
    const withSelected = employeeDirectoryFeature.reducer(
      initialEmployeeDirectoryState,
      EmployeeDirectoryActions.loadDetailSuccess({ detail: sampleDetail }),
    );
    expect(withSelected.selectedEmployee?.employeeId).toBe('emp-0001');

    const cleared = employeeDirectoryFeature.reducer(
      withSelected,
      EmployeeDirectoryActions.loadDetail({ employeeId: 'emp-0002' }),
    );
    expect(cleared.selectedEmployee).toBeNull();
    expect(cleared.detailLoading).toBeTrue();

    api.getEmployeeDetail.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found' })),
    );
    store.dispatch(EmployeeDirectoryActions.loadDetail({ employeeId: 'emp-9999' }));
    expect(store.selectSignal(employeeDirectoryFeature.selectDetailNotFound)()).toBeTrue();
    expect(store.selectSignal(employeeDirectoryFeature.selectSelectedEmployee)()).toBeNull();
  });

  it('AC-EL-26 deletes the selected employee, refreshes the list and returns from details to Employees', () => {
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: sampleDetail }));
    api.listEmployees.calls.reset();
    api.getFilters.calls.reset();

    store.dispatch(
      EmployeeDirectoryActions.deleteEmployee({
        employeeId: 'emp-0001',
        navigateToDashboard: true,
      }),
    );

    expect(api.deleteEmployee).toHaveBeenCalledWith('emp-0001');
    expect(store.selectSignal(employeeDirectoryFeature.selectSelectedEmployee)()).toBeNull();
    expect(api.getFilters).toHaveBeenCalledTimes(1);
    expect(api.listEmployees).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/self-service/employees']);
  });

  // AC-EL-31
  it('AC-EL-31 uploads valid PDF via API and rejects unsupported file types client-side', () => {
    const validFile = new File(['pdf-bytes'], 'id.pdf', { type: 'application/pdf' });
    api.uploadEmployeeDocument.and.returnValue(
      of({ fileName: 'id.pdf', contentType: 'application/pdf', sizeBytes: 9 }),
    );
    store.dispatch(EmployeeDirectoryActions.loadDetailSuccess({ detail: sampleDetail }));

    store.dispatch(
      EmployeeDirectoryActions.uploadDocument({ employeeId: 'emp-0001', file: validFile }),
    );
    expect(api.uploadEmployeeDocument).toHaveBeenCalledWith('emp-0001', validFile);
    expect(store.selectSignal(employeeDirectoryFeature.selectUploadedDocument)()?.fileName).toBe(
      'id.pdf',
    );

    const badFile = new File(['bad'], 'malware.exe', { type: 'application/octet-stream' });
    api.uploadEmployeeDocument.calls.reset();
    store.dispatch(
      EmployeeDirectoryActions.uploadDocument({ employeeId: 'emp-0001', file: badFile }),
    );
    expect(api.uploadEmployeeDocument).not.toHaveBeenCalled();
    expect(store.selectSignal(employeeDirectoryFeature.selectDocErrorKey)()).toBe(
      'EP.DOC.ERROR_INVALID',
    );
  });
});
