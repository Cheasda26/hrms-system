import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { TranslatePipe } from '@ngx-translate/core';

import { SaveEmployeeProfileRequest } from '../store/employee-profile.models';

@Component({
  selector: 'ess-review-submit-dialog',
  imports: [MatDialogModule, MatListModule, MatDividerModule, MatButtonModule, TranslatePipe],
  template: `
    <h2 mat-dialog-title>{{ 'EP.REVIEW.TITLE' | translate }}</h2>
    <mat-dialog-content>
      <mat-list>
        <mat-list-item>
          <span matListItemTitle>{{ 'EP.GENERAL.MARITAL_STATUS' | translate }}</span>
          <span matListItemLine>{{ 'EP.MARITAL.' + data.maritalStatus | translate }}</span>
        </mat-list-item>
        <mat-divider />
        <mat-list-item>
          <span matListItemTitle>{{ 'EP.GENERAL.PHONE_NUMBER' | translate }}</span>
          <span matListItemLine>{{ data.phoneCountryCode }} {{ data.phoneNumber }}</span>
        </mat-list-item>
        <mat-divider />
        <mat-list-item>
          <span matListItemTitle>{{ 'EP.GENERAL.PERSONAL_EMAIL' | translate }}</span>
          <span matListItemLine>{{ data.personalEmail }}</span>
        </mat-list-item>
        <mat-divider />
        <mat-list-item>
          <span matListItemTitle>{{ 'EP.EDU.TITLE' | translate }}</span>
          <span matListItemLine>{{ data.educations.length }}</span>
        </mat-list-item>
        <mat-divider />
        <mat-list-item>
          <span matListItemTitle>{{ 'EP.FAM.TITLE' | translate }}</span>
          <span matListItemLine>{{ data.familyMembers.length }}</span>
        </mat-list-item>
      </mat-list>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button type="button" [mat-dialog-close]="false">
        {{ 'EP.ACTIONS.CANCEL' | translate }}
      </button>
      <button
        mat-flat-button
        type="button"
        [mat-dialog-close]="true"
        data-testid="confirm-submit-btn"
      >
        {{ 'EP.ACTIONS.CONFIRM_SUBMIT' | translate }}
      </button>
    </mat-dialog-actions>
  `,
})
export class ReviewSubmitDialogComponent {
  readonly data = inject<SaveEmployeeProfileRequest>(MAT_DIALOG_DATA);
}
