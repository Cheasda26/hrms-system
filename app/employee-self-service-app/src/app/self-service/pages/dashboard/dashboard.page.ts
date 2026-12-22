import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'ess-dashboard-page',
  imports: [DatePipe, MatCardModule, MatListModule, MatIconModule, TranslatePipe],
  template: `
    @if (employee(); as e) {
      <mat-card appearance="outlined" class="profile-card">
        <mat-card-header>
          <mat-icon mat-card-avatar>account_circle</mat-icon>
          <mat-card-title>{{ e.fullName }}</mat-card-title>
          <mat-card-subtitle>{{ e.position }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <mat-list>
            <mat-list-item>
              <span matListItemTitle>{{ 'ESS.PROFILE.EMPLOYEE_CODE' | translate }}</span>
              <span matListItemLine>{{ e.employeeCode }}</span>
            </mat-list-item>
            <mat-list-item>
              <span matListItemTitle>{{ 'ESS.PROFILE.DEPARTMENT' | translate }}</span>
              <span matListItemLine>{{ e.department }}</span>
            </mat-list-item>
            <mat-list-item>
              <span matListItemTitle>{{ 'ESS.PROFILE.BRANCH' | translate }}</span>
              <span matListItemLine>{{ e.branch }}</span>
            </mat-list-item>
            <mat-list-item>
              <span matListItemTitle>{{ 'ESS.PROFILE.JOIN_DATE' | translate }}</span>
              <span matListItemLine>{{ e.joinDate | date: 'mediumDate' }}</span>
            </mat-list-item>
          </mat-list>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: `
    .profile-card {
      max-width: 480px;
    }
  `,
})
export class DashboardPage {
  readonly employee = toSignal(inject(EmployeeService).getCurrentEmployee());
}
