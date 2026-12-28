import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';

export interface ConfirmDeleteDialogData {
  name: string;
  code: string;
}

@Component({
  selector: 'ess-confirm-delete-dialog',
  imports: [MatDialogModule, MatButtonModule, TranslatePipe],
  template: `
    <h2 mat-dialog-title>{{ 'EL.DIALOG.DELETE_TITLE' | translate }}</h2>
    <mat-dialog-content>
      <p>{{ 'EL.DIALOG.DELETE_CONFIRM' | translate: { name: data.name, code: data.code } }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button type="button" [mat-dialog-close]="false">
        {{ 'EP.ACTIONS.CANCEL' | translate }}
      </button>
      <button
        mat-flat-button
        type="button"
        class="del-confirm-btn"
        [mat-dialog-close]="true"
        data-testid="confirm-delete-btn"
      >
        {{ 'EL.ACTIONS.DELETE' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .del-confirm-btn {
      background: var(--hrms-status-error) !important;
      color: var(--hrms-text-on-primary) !important;
    }
  `,
})
export class ConfirmDeleteDialogComponent {
  readonly data = inject<ConfirmDeleteDialogData>(MAT_DIALOG_DATA);
}
