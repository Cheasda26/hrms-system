import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';

import { SaveEmployeeJobRequest } from '../store/employee-directory.models';

export interface EmployeeJobDialogData {
  mode: 'create' | 'edit';
  initial?: SaveEmployeeJobRequest;
}

@Component({
  selector: 'ess-employee-job-dialog',
  providers: [provideNativeDateAdapter()],
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>
      {{ (data.mode === 'edit' ? 'EL.DIALOG.EDIT_TITLE' : 'EL.DIALOG.ADD_TITLE') | translate }}
    </h2>
    <mat-dialog-content>
      <form [formGroup]="form" id="employee-job-form" class="dialog-grid" (ngSubmit)="submit()">
        <mat-form-field appearance="outline">
          <mat-label>{{ 'EL.COL.CODE' | translate }}</mat-label>
          <input matInput formControlName="employeeCode" maxlength="20" data-testid="job-code-input" />
          @if (form.controls.employeeCode.invalid && form.controls.employeeCode.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EL.COL.FULL_NAME' | translate }}</mat-label>
          <input matInput formControlName="fullName" maxlength="150" data-testid="job-name-input" />
          @if (form.controls.fullName.invalid && form.controls.fullName.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EL.COL.POSITION' | translate }}</mat-label>
          <input matInput formControlName="position" maxlength="100" data-testid="job-position-input" />
          @if (form.controls.position.invalid && form.controls.position.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EL.COL.DEPARTMENT' | translate }}</mat-label>
          <input matInput formControlName="department" maxlength="100" data-testid="job-dept-input" />
          @if (form.controls.department.invalid && form.controls.department.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EL.COL.BRANCH' | translate }}</mat-label>
          <input matInput formControlName="branch" maxlength="100" data-testid="job-branch-input" />
          @if (form.controls.branch.invalid && form.controls.branch.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EL.DETAIL.WORK_EMAIL' | translate }}</mat-label>
          <input
            matInput
            type="email"
            formControlName="workEmail"
            maxlength="150"
            data-testid="job-email-input"
          />
          @if (form.controls.workEmail.hasError('required') && form.controls.workEmail.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          } @else if (form.controls.workEmail.hasError('email') && form.controls.workEmail.touched) {
            <mat-error>{{ 'EP.VALIDATION.EMAIL' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="span-2">
          <mat-label>{{ 'ESS.PROFILE.JOIN_DATE' | translate }}</mat-label>
          <input
            matInput
            [matDatepicker]="joinPicker"
            formControlName="joinDate"
            data-testid="job-date-input"
          />
          <mat-datepicker-toggle matIconSuffix [for]="joinPicker" />
          <mat-datepicker #joinPicker />
          @if (form.controls.joinDate.invalid && form.controls.joinDate.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button type="button" [mat-dialog-close]="undefined">
        {{ 'EP.ACTIONS.CANCEL' | translate }}
      </button>
      <button
        mat-flat-button
        type="submit"
        form="employee-job-form"
        class="ep-submit-btn"
        data-testid="save-employee-job-btn"
      >
        {{ 'EP.ACTIONS.SAVE' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .dialog-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 14px;
      padding-top: 8px;
      min-width: min(520px, 84vw);
    }
    .span-2 {
      grid-column: 1 / -1;
    }
    @media (max-width: 640px) {
      .dialog-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class EmployeeJobDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(
    MatDialogRef<EmployeeJobDialogComponent, SaveEmployeeJobRequest>,
  );
  readonly data = inject<EmployeeJobDialogData>(MAT_DIALOG_DATA);

  readonly form = this.fb.group({
    employeeCode: this.fb.nonNullable.control(this.data.initial?.employeeCode ?? '', [
      Validators.required,
      Validators.maxLength(20),
    ]),
    fullName: this.fb.nonNullable.control(this.data.initial?.fullName ?? '', [
      Validators.required,
      Validators.maxLength(150),
    ]),
    position: this.fb.nonNullable.control(this.data.initial?.position ?? '', [
      Validators.required,
      Validators.maxLength(100),
    ]),
    department: this.fb.nonNullable.control(this.data.initial?.department ?? '', [
      Validators.required,
      Validators.maxLength(100),
    ]),
    branch: this.fb.nonNullable.control(this.data.initial?.branch ?? '', [
      Validators.required,
      Validators.maxLength(100),
    ]),
    workEmail: this.fb.nonNullable.control(this.data.initial?.workEmail ?? '', [
      Validators.required,
      Validators.email,
      Validators.maxLength(150),
    ]),
    joinDate: this.fb.control<Date | string | null>(
      this.parseIsoDate(this.data.initial?.joinDate) ?? new Date(),
      [Validators.required],
    ),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.dialogRef.close({
      employeeCode: raw.employeeCode.trim().toUpperCase(),
      fullName: raw.fullName.trim(),
      position: raw.position.trim(),
      department: raw.department.trim(),
      branch: raw.branch.trim(),
      workEmail: raw.workEmail.trim(),
      joinDate: this.formatIsoDate(raw.joinDate),
    });
  }

  private parseIsoDate(iso?: string): Date | null {
    if (!iso) {
      return null;
    }
    const parts = iso.split('-').map(Number);
    if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return new Date(iso);
  }

  private formatIsoDate(value: Date | string | null): string {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      const y = value.getFullYear();
      const m = String(value.getMonth() + 1).padStart(2, '0');
      const d = String(value.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return String(value ?? '').trim();
  }
}
