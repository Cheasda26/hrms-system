import { provideNativeDateAdapter } from '@angular/material/core';
import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';

import { hrRoleGuard } from './core/auth/hr-role.guard';
import { EssLayoutComponent } from './layout/ess-layout.component';
import { DashboardPage } from './pages/dashboard/dashboard.page';
import { EmployeeDirectoryEffects } from './pages/employees/store/employee-directory.effects';
import { employeeDirectoryFeature } from './pages/employees/store/employee-directory.reducer';
import { HomePage } from './pages/home/home.page';
import { EmployeeProfileEffects } from './pages/profile/store/employee-profile.effects';
import { employeeProfileFeature } from './pages/profile/store/employee-profile.reducer';

export const SELF_SERVICE_ROUTES: Routes = [
  {
    path: '',
    component: EssLayoutComponent,
    providers: [provideNativeDateAdapter()],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomePage },
      { path: 'dashboard', component: DashboardPage },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/profile/employee-profile.page').then((m) => m.EmployeeProfilePage),
        providers: [
          provideNativeDateAdapter(),
          provideState(employeeProfileFeature),
          provideEffects(EmployeeProfileEffects),
        ],
      },
      {
        path: 'employees',
        canActivate: [hrRoleGuard],
        providers: [provideState(employeeDirectoryFeature), provideEffects(EmployeeDirectoryEffects)],
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./pages/employees/employee-management.page').then(
                (m) => m.EmployeeManagementPage,
              ),
          },
          {
            path: ':employeeId',
            canActivate: [hrRoleGuard],
            loadComponent: () =>
              import('./pages/employees/employee-management.page').then(
                (m) => m.EmployeeManagementPage,
              ),
          },
        ],
      },

      // Feature routes are added only after each feature's spec is Approved (see AGENTS.md):
      // TODO(LR): leave request      -> specs/employee-self-service/leave-request
      // TODO(LA): leave approval     -> specs/employee-self-service/leave-approval
      // TODO(AT): attendance tracking -> specs/employee-self-service/attendance-tracking
    ],
  },
];
