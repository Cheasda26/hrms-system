import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';

import { FamilyMemberEntry, FamilyRelationship } from '../store/employee-profile.models';

@Component({
  selector: 'ess-family-member-dialog',
  providers: [provideNativeDateAdapter()],
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'EP.FAM.ADD' | translate }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-grid" id="family-dialog-form" (ngSubmit)="submit()">
        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.FAM.FULL_NAME' | translate }}</mat-label>
          <input matInput formControlName="fullName" />
          @if (form.controls.fullName.invalid && form.controls.fullName.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.FAM.RELATIONSHIP' | translate }}</mat-label>
          <mat-select formControlName="relationship">
            @for (rel of relationships; track rel) {
              <mat-option [value]="rel">{{ 'EP.REL.' + rel | translate }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.FAM.DOB' | translate }}</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="dateOfBirth" />
          <mat-datepicker-toggle matIconSuffix [for]="picker" />
          <mat-datepicker #picker />
          @if (form.controls.dateOfBirth.invalid && form.controls.dateOfBirth.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>{{ 'EP.FAM.PHONE' | translate }}</mat-label>
          <input matInput formControlName="phoneNumber" />
          @if (form.controls.phoneNumber.invalid && form.controls.phoneNumber.touched) {
            <mat-error>{{ 'EP.VALIDATION.REQUIRED' | translate }}</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button type="button" [mat-dialog-close]="undefined">
        {{ 'EP.ACTIONS.CANCEL' | translate }}
      </button>
      <button mat-flat-button type="submit" form="family-dialog-form" data-testid="save-fam-btn">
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
export class FamilyMemberDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(
    MatDialogRef<FamilyMemberDialogComponent, FamilyMemberEntry>,
  );
  readonly data = inject<FamilyMemberEntry | null>(MAT_DIALOG_DATA, { optional: true });
  readonly relationships: FamilyRelationship[] = ['FATHER', 'MOTHER', 'SIBLING', 'SPOUSE', 'CHILD'];

  readonly form = this.fb.group({
    fullName: this.fb.nonNullable.control(this.data?.fullName ?? '', [Validators.required]),
    relationship: this.fb.nonNullable.control<FamilyRelationship>(
      this.data?.relationship ?? 'FATHER',
      [Validators.required],
    ),
    dateOfBirth: this.fb.control<Date | string | null>(
      this.parseIsoDate(this.data?.dateOfBirth),
      [Validators.required],
    ),
    phoneNumber: this.fb.nonNullable.control(this.data?.phoneNumber ?? '', [Validators.required]),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const fullName = raw.fullName.trim();
    this.dialogRef.close({
      id: this.data?.id ?? `fam-${Date.now()}`,
      fullName,
      initials: FamilyMemberDialogComponent.computeInitials(fullName),
      relationship: raw.relationship,
      dateOfBirth: this.formatIsoDate(raw.dateOfBirth),
      phoneNumber: raw.phoneNumber.trim(),
    });
  }

  static computeInitials(fullName: string): string {
    return fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .map((part) => part[0].toUpperCase())
      .join('');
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
