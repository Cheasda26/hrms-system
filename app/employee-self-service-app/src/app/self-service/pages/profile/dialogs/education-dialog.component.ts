import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';

import { EducationEntry } from '../store/employee-profile.models';

@Component({
  selector: 'ess-education-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'EP.EDU.ADD' | translate }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-grid" id="education-dialog-form" (ngSubmit)="submit()">
        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.EDU.DEGREE_CODE' | translate }}</mat-label>
          <input matInput formControlName="degreeCode" maxlength="6" />
          @if (form.controls.degreeCode.invalid && form.controls.degreeCode.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.EDU.DEGREE_TITLE' | translate }}</mat-label>
          <input matInput formControlName="degreeTitle" />
          @if (form.controls.degreeTitle.invalid && form.controls.degreeTitle.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.EDU.MAJOR' | translate }}</mat-label>
          <input matInput formControlName="major" />
          @if (form.controls.major.invalid && form.controls.major.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.EDU.INSTITUTION' | translate }}</mat-label>
          <input matInput formControlName="institution" />
          @if (form.controls.institution.invalid && form.controls.institution.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.EDU.GRADUATED_DATE' | translate }}</mat-label>
          <input matInput formControlName="graduatedMonthYear" />
          @if (
            form.controls.graduatedMonthYear.invalid && form.controls.graduatedMonthYear.touched
          ) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button type="button" [mat-dialog-close]="undefined">
        {{ 'EP.ACTIONS.CANCEL' | translate }}
      </button>
      <button mat-flat-button type="submit" form="education-dialog-form" data-testid="save-edu-btn">
        {{ 'EP.ACTIONS.SAVE' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .dialog-grid {
      display: grid;
      gap: 12px;
      padding-top: 8px;
      min-width: min(420px, 80vw);
    }
  `,
})
export class EducationDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<EducationDialogComponent, EducationEntry>);
  readonly data = inject<EducationEntry | null>(MAT_DIALOG_DATA, { optional: true });

  readonly form = this.fb.nonNullable.group({
    degreeCode: [this.data?.degreeCode ?? '', [Validators.required, Validators.maxLength(6)]],
    degreeTitle: [this.data?.degreeTitle ?? '', [Validators.required]],
    major: [this.data?.major ?? '', [Validators.required]],
    institution: [this.data?.institution ?? '', [Validators.required]],
    graduatedMonthYear: [this.data?.graduatedMonthYear ?? '', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.dialogRef.close({
      id: this.data?.id ?? `edu-${Date.now()}`,
      degreeCode: raw.degreeCode.trim().toUpperCase(),
      degreeTitle: raw.degreeTitle.trim(),
      major: raw.major.trim(),
      institution: raw.institution.trim(),
      graduatedMonthYear: raw.graduatedMonthYear.trim(),
    });
  }
}
