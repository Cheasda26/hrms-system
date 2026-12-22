import { provideNativeDateAdapter } from '@angular/material/core';
import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';

import { EssLayoutComponent } from './layout/ess-layout.component';
import { HomePage } from './pages/home/home.page';
import { DashboardPage } from './pages/dashboard/dashboard.page';
import { EmployeeProfileEffects } from './pages/profile/store/employee-profile.effects';
import { employeeProfileFeature } from './pages/profile/store/employee-profile.reducer';

export const SELF_SERVICE_ROUTES: Routes = [
  {
    path: '',
    component: EssLayoutComponent,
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

      // Feature routes are added only after each feature's spec is Approved (see AGENTS.md):
      // TODO(LR): leave request      -> specs/employee-self-service/leave-request
      // TODO(LA): leave approval     -> specs/employee-self-service/leave-approval
      // TODO(AT): attendance tracking -> specs/employee-self-service/attendance-tracking
    ],
  },
];
