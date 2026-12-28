import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';

import { hrRoleGuard } from './core/auth/hr-role.guard';
import { EssLayoutComponent } from './layout/ess-layout.component';
import { DashboardPage } from './pages/dashboard/dashboard.page';
import { EmployeeManagementPage } from './pages/employees/employee-management.page';
import { SELF_SERVICE_ROUTES } from './self-service.routes';

describe('SELF_SERVICE_ROUTES & DashboardPage HR Employee Directory integration', () => {
  const rootRoute = SELF_SERVICE_ROUTES[0];
  const children = rootRoute.children ?? [];

  it('should redirect the module root to home', () => {
    const root = children.find((r) => r.path === '');
    expect(root?.redirectTo).toBe('home');
  });

  it('should expose the home and dashboard pages with the shared date adapter provider', () => {
    const paths = children.map((r) => r.path);
    expect(paths).toContain('home');
    expect(paths).toContain('dashboard');
    expect(rootRoute.providers?.length).toBe(1);
  });

  // AC-EP-01
  it('AC-EP-01 registers the lazy /self-service/profile route with NgRx and date adapter providers', async () => {
    const profileRoute = children.find((r) => r.path === 'profile');
    expect(profileRoute).toBeDefined();
    expect(profileRoute?.loadComponent).toBeDefined();
    expect(profileRoute?.providers?.length).toBe(3);
    const loaded = await profileRoute!.loadComponent!();
    expect(loaded).toBeDefined();
  });

  // AC-EL-12, AC-EL-18, AC-EL-23
  it('AC-EL-12 AC-EL-18 AC-EL-23 guards both employee routes and lazily loads the same management page', async () => {
    const employeesRoute = children.find((r) => r.path === 'employees');
    expect(employeesRoute?.canActivate).toContain(hrRoleGuard);
    expect(employeesRoute?.providers?.length).toBe(2);

    const employeeChildren = employeesRoute?.children ?? [];
    const listRoute = employeeChildren.find((r) => r.path === '');
    expect(listRoute?.loadComponent).toBeDefined();
    expect(await listRoute!.loadComponent!()).toBe(EmployeeManagementPage);

    const detailRoute = employeeChildren.find((r) => r.path === ':employeeId');
    expect(detailRoute?.canActivate).toContain(hrRoleGuard);
    expect(detailRoute?.loadComponent).toBeDefined();
    expect(await detailRoute!.loadComponent!()).toBe(EmployeeManagementPage);
  });

  it('AC-EL-22 shows the Employees tab only for HR users', async () => {
    await TestBed.configureTestingModule({
      imports: [EssLayoutComponent],
      providers: [
        provideHttpClient(),
        provideNoopAnimations(),
        provideRouter([]),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        provideStore({
          auth: () => ({
            accessToken: 'jwt-emp',
            user: {
              id: 'emp-0001',
              username: 'sok.dara',
              fullName: 'Sok Dara',
              roles: ['EMPLOYEE'],
              permissions: [],
            },
          }),
        }),
      ],
    }).compileComponents();

    const employeeFixture = TestBed.createComponent(EssLayoutComponent);
    employeeFixture.detectChanges();
    expect(
      employeeFixture.nativeElement.querySelector('[data-testid="ess-tab-employees"]'),
    ).toBeNull();

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [EssLayoutComponent],
      providers: [
        provideHttpClient(),
        provideNoopAnimations(),
        provideRouter([]),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        provideStore({
          auth: () => ({
            accessToken: 'jwt-hr',
            user: {
              id: 'hr-0001',
              username: 'chan.bopha',
              fullName: 'Chan Bopha',
              roles: ['HR'],
              permissions: [],
            },
          }),
        }),
      ],
    }).compileComponents();

    const hrFixture = TestBed.createComponent(EssLayoutComponent);
    hrFixture.detectChanges();
    expect(
      hrFixture.nativeElement.querySelector('[data-testid="ess-tab-employees"]'),
    ).not.toBeNull();
  });

  // AC-EL-22
  it('AC-EL-22 does not embed the Employee Directory on Dashboard for either HR or employee users', async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        provideHttpClient(),
        provideNoopAnimations(),
        provideRouter([]),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        provideStore({
          auth: () => ({
            accessToken: 'jwt-emp',
            user: {
              id: 'emp-0001',
              username: 'sok.dara',
              fullName: 'Sok Dara',
              roles: ['EMPLOYEE'],
              permissions: ['ESS_VIEW'],
            },
          }),
        }),
      ],
    }).compileComponents();

    const empFixture = TestBed.createComponent(DashboardPage);
    empFixture.detectChanges();
    expect(empFixture.nativeElement.querySelector('ess-employee-list-page')).toBeNull();

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        provideHttpClient(),
        provideNoopAnimations(),
        provideRouter([]),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
        provideStore({
          auth: () => ({
            accessToken: 'jwt-hr',
            user: {
              id: 'hr-0001',
              username: 'chan.bopha',
              fullName: 'Chan Bopha',
              roles: ['HR'],
              permissions: ['ESS_VIEW', 'ESS_APPROVE'],
            },
          }),
        }),
      ],
    }).compileComponents();

    const hrFixture = TestBed.createComponent(DashboardPage);
    hrFixture.detectChanges();
    expect(hrFixture.nativeElement.querySelector('ess-employee-list-page')).toBeNull();
  });
});
