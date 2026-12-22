import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'ess-home-page',
  imports: [MatCardModule, MatButtonModule, MatIconModule, RouterLink, TranslatePipe],
  template: `
    @if (employee(); as e) {
      <mat-card appearance="outlined" class="ess-welcome-card">
        <mat-card-content class="ess-welcome-body">
          <div class="ess-welcome-avatar">
            <mat-icon>badge</mat-icon>
          </div>
          <div class="ess-welcome-text">
            <h2>{{ 'ESS.HOME.GREETING' | translate: { name: e.fullName } }}</h2>
            <p>{{ 'ESS.HOME.INTRO' | translate }}</p>
          </div>
          <div class="ess-welcome-actions">
            <a mat-flat-button routerLink="../profile" class="ess-primary-link">
              <mat-icon>person_outline</mat-icon>
              {{ 'ESS.NAV.PROFILE' | translate }}
            </a>
            <a mat-stroked-button routerLink="../dashboard" class="ess-secondary-link">
              <mat-icon>dashboard</mat-icon>
              {{ 'ESS.NAV.DASHBOARD' | translate }}
            </a>
          </div>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: `
    .ess-welcome-card {
      border-radius: 16px;
      border-color: var(--hrms-border);
      background: var(--hrms-surface-card);
    }
    .ess-welcome-body {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 24px !important;
      flex-wrap: wrap;
    }
    .ess-welcome-avatar {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--hrms-primary-bg-10);
      color: var(--hrms-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ess-welcome-text {
      flex: 1;
      min-width: 220px;
    }
    .ess-welcome-text h2 {
      margin: 0 0 4px;
      font-size: 20px;
      font-weight: 600;
      color: var(--hrms-text-primary);
    }
    .ess-welcome-text p {
      margin: 0;
      font-size: 14px;
      color: var(--hrms-text-secondary);
    }
    .ess-welcome-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ess-primary-link {
      background: var(--hrms-primary) !important;
      color: var(--hrms-text-on-primary) !important;
      border-radius: 10px;
    }
    .ess-secondary-link {
      border-color: var(--hrms-border) !important;
      border-radius: 10px;
    }
  `,
})
export class HomePage {
  readonly employee = toSignal(inject(EmployeeService).getCurrentEmployee());
}
