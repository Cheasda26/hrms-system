import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';

import { selectIsHrUser, selectSharedHostAuth } from '../../core/auth/ess-auth.selectors';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'ess-dashboard-page',
  imports: [DatePipe, MatCardModule, MatIconModule, TranslatePipe],
  template: `
    <div class="dash-stack">
      @if (employee(); as e) {
        <mat-card appearance="outlined" class="dash-summary-card" data-testid="dashboard-summary-card">
          <mat-card-content class="dash-summary-body">
            <div class="dash-avatar">{{ initials() }}</div>
            <div class="dash-identity">
              <h2 class="dash-name">{{ displayName() }}</h2>
              <p class="dash-role">{{ isHr() ? 'HR' : e.position }}</p>
            </div>
            <div class="dash-metrics">
              @if (!isHr()) {
                <div>
                  <span class="dash-meta-label">{{ 'ESS.PROFILE.EMPLOYEE_CODE' | translate }}</span>
                  <strong>{{ e.employeeCode }}</strong>
                </div>
                <div>
                  <span class="dash-meta-label">{{ 'ESS.PROFILE.DEPARTMENT' | translate }}</span>
                  <strong>{{ e.department }}</strong>
                </div>
                <div>
                  <span class="dash-meta-label">{{ 'ESS.PROFILE.BRANCH' | translate }}</span>
                  <strong>{{ e.branch }}</strong>
                </div>
                <div>
                  <span class="dash-meta-label">{{ 'ESS.PROFILE.JOIN_DATE' | translate }}</span>
                  <strong>{{ e.joinDate | date: 'mediumDate' }}</strong>
                </div>
              }
            </div>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: `
    .dash-stack {
      display: grid;
      gap: 20px;
    }
    .dash-summary-card {
      border-radius: var(--hrms-radius-lg);
      border-color: var(--hrms-border);
      background: var(--hrms-surface-card);
    }
    .dash-summary-body {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 20px 24px !important;
      flex-wrap: wrap;
    }
    .dash-avatar {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--hrms-primary);
      color: var(--hrms-text-on-primary);
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 16px;
    }
    .dash-identity {
      min-width: 180px;
    }
    .dash-name {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }
    .dash-role {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--hrms-text-secondary);
    }
    .dash-metrics {
      flex: 1;
      display: flex;
      justify-content: flex-end;
      gap: 28px;
      flex-wrap: wrap;
    }
    .dash-meta-label {
      display: block;
      font-size: 12px;
      color: var(--hrms-text-secondary);
    }
  `,
})
export class DashboardPage {
  private readonly store = inject(Store, { optional: true });
  readonly employee = toSignal(inject(EmployeeService).getCurrentEmployee());
  readonly isHr = this.store ? this.store.selectSignal(selectIsHrUser) : signal(false);
  private readonly hostAuth = this.store
    ? this.store.selectSignal(selectSharedHostAuth)
    : signal(undefined);

  readonly displayName = computed(
    () => this.hostAuth()?.user?.fullName || this.employee()?.fullName || '',
  );

  readonly initials = computed(() =>
    this.displayName()
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join(''),
  );
}
