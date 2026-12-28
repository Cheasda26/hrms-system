import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, ParamMap, convertToParamMap, provideRouter } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject, EMPTY, of } from 'rxjs';

import { EmployeeManagementPage } from './employee-management.page';
import { EmployeeDirectoryApiService } from './employee-directory-api.service';
import { EmployeeDirectoryActions } from './store/employee-directory.actions';
import { employeeDirectoryFeature } from './store/employee-directory.reducer';

describe('EmployeeManagementPage', () => {
  let fixture: ComponentFixture<EmployeeManagementPage>;
  let component: EmployeeManagementPage;
  let store: Store;
  let paramMap$: BehaviorSubject<ParamMap>;
  let routeMock: {
    paramMap: BehaviorSubject<ParamMap>;
    queryParamMap: BehaviorSubject<ParamMap>;
    snapshot: { paramMap: ParamMap };
  };

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject<ParamMap>(convertToParamMap({}));
    routeMock = {
      paramMap: paramMap$,
      queryParamMap: new BehaviorSubject<ParamMap>(convertToParamMap({})),
      snapshot: { paramMap: convertToParamMap({}) },
    };

    const api = jasmine.createSpyObj<EmployeeDirectoryApiService>('EmployeeDirectoryApiService', [
      'getFilters',
      'listEmployees',
      'getEmployeeDetail',
    ]);
    api.getFilters.and.returnValue(of({ departments: [], branches: [] }));
    api.listEmployees.and.returnValue(
      of({ items: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }),
    );
    api.getEmployeeDetail.and.returnValue(EMPTY);

    await TestBed.configureTestingModule({
      imports: [EmployeeManagementPage],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        provideStore({ [employeeDirectoryFeature.name]: employeeDirectoryFeature.reducer }),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        { provide: EmployeeDirectoryApiService, useValue: api },
        { provide: ActivatedRoute, useValue: routeMock },
        {
          provide: MatDialog,
          useValue: { open: () => ({ afterClosed: () => of(undefined) }) },
        },
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy('open') } },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(EmployeeManagementPage);
    component = fixture.componentInstance;
  });

  // AC-EL-12
  it('AC-EL-12 swaps to Employee Details and loads the employee when its route parameter changes', () => {
    const dispatch = spyOn(store, 'dispatch').and.callThrough();
    fixture.detectChanges();

    routeMock.snapshot.paramMap = convertToParamMap({ employeeId: 'emp-0001' });
    paramMap$.next(routeMock.snapshot.paramMap);
    fixture.detectChanges();

    expect(component.selectedEmployeeId()).toBe('emp-0001');
    expect(fixture.nativeElement.querySelector('ess-employee-detail-page')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ess-employee-list-page')).toBeNull();
    expect(dispatch).toHaveBeenCalledWith(
      EmployeeDirectoryActions.loadDetail({ employeeId: 'emp-0001' }),
    );
  });

  // AC-EL-18
  it('AC-EL-18 returns to Employees without resetting directory search, filter, page, or page size', () => {
    fixture.detectChanges();
    store.dispatch(EmployeeDirectoryActions.setSearch({ search: 'Sok' }));
    store.dispatch(EmployeeDirectoryActions.setDepartment({ department: 'Credit' }));
    store.dispatch(EmployeeDirectoryActions.setBranch({ branch: 'Battambang Branch' }));
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 0, size: 25 }));
    store.dispatch(EmployeeDirectoryActions.setPage({ page: 2, size: 25 }));

    routeMock.snapshot.paramMap = convertToParamMap({ employeeId: 'emp-0001' });
    paramMap$.next(routeMock.snapshot.paramMap);
    fixture.detectChanges();

    routeMock.snapshot.paramMap = convertToParamMap({});
    paramMap$.next(routeMock.snapshot.paramMap);
    fixture.detectChanges();

    expect(component.selectedEmployeeId()).toBe('');
    expect(fixture.nativeElement.querySelector('ess-employee-list-page')).not.toBeNull();
    expect(store.selectSignal(employeeDirectoryFeature.selectSearch)()).toBe('Sok');
    expect(store.selectSignal(employeeDirectoryFeature.selectDepartment)()).toBe('Credit');
    expect(store.selectSignal(employeeDirectoryFeature.selectBranch)()).toBe('Battambang Branch');
    expect(store.selectSignal(employeeDirectoryFeature.selectPage)()).toBe(2);
    expect(store.selectSignal(employeeDirectoryFeature.selectSize)()).toBe(25);
  });

  // AC-EL-28
  it('AC-EL-28 renders only the employee table at the base route', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ess-employee-list-page')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ess-employee-detail-page')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="employee-management-tabs"]')).toBeNull();
  });
});
