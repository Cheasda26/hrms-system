import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, OnInit, effect, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';

import { selectIsHrUser } from '../../core/auth/ess-auth.selectors';
import { EducationDialogComponent } from './dialogs/education-dialog.component';
import { FamilyMemberDialogComponent } from './dialogs/family-member-dialog.component';
import { ReviewSubmitDialogComponent } from './dialogs/review-submit-dialog.component';
import { EmployeeProfileActions } from './store/employee-profile.actions';
import {
  EducationEntry,
  FamilyMemberEntry,
  MaritalStatus,
  ProfileStatus,
  SaveEmployeeProfileRequest,
} from './store/employee-profile.models';
import { employeeProfileFeature } from './store/employee-profile.reducer';

@Component({
  selector: 'ess-employee-profile-page',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    TranslatePipe,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    MatDialogModule,
  ],
  templateUrl: './employee-profile.page.html',
  styleUrl: './employee-profile.page.scss',
})
export class EmployeeProfilePage implements OnInit {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  readonly isHr = this.store.selectSignal(selectIsHrUser);
  readonly profile = this.store.selectSignal(employeeProfileFeature.selectData);
  readonly loading = this.store.selectSignal(employeeProfileFeature.selectLoading);
  readonly saving = this.store.selectSignal(employeeProfileFeature.selectSaving);
  readonly documentUploading = this.store.selectSignal(
    employeeProfileFeature.selectDocumentUploading,
  );
  readonly docErrorKey = this.store.selectSignal(employeeProfileFeature.selectDocErrorKey);

  readonly maritalStatuses: MaritalStatus[] = ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'];
  readonly editingGeneral = signal(false);
  readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly form = this.fb.nonNullable.group({
    maritalStatus: ['SINGLE' as MaritalStatus, [Validators.required]],
    phoneNumber: ['', [Validators.required]],
    personalEmail: ['', [Validators.required, Validators.email]],
    emergencyPhone: ['', [Validators.required]],
    currentAddress: ['', [Validators.required]],
    permanentAddress: ['', [Validators.required]],
  });

  private hydratedEmployeeId: string | null = null;

  constructor() {
    effect(() => {
      const data = this.profile();
      if (data && data.employeeId !== this.hydratedEmployeeId) {
        this.hydratedEmployeeId = data.employeeId;
        this.form.patchValue(
          {
            maritalStatus: data.maritalStatus,
            phoneNumber: data.phoneNumber,
            personalEmail: data.personalEmail,
            emergencyPhone: data.emergencyPhone,
            currentAddress: data.currentAddress,
            permanentAddress: data.permanentAddress,
          },
          { emitEvent: false },
        );
      }
    });
  }

  ngOnInit(): void {
    this.store.dispatch(EmployeeProfileActions.load());
  }

  toggleEditGeneral(): void {
    this.editingGeneral.update((v) => !v);
  }

  triggerFileUpload(): void {
    this.fileInputRef()?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.store.dispatch(EmployeeProfileActions.uploadDocument({ file }));
      input.value = '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onFileDropped(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.store.dispatch(EmployeeProfileActions.uploadDocument({ file }));
    }
  }

  openAddEducation(): void {
    this.dialog
      .open(EducationDialogComponent, { width: '480px', data: { mode: 'add' } })
      .afterClosed()
      .subscribe((result?: EducationEntry) => {
        if (result) {
          this.store.dispatch(EmployeeProfileActions.addEducation({ entry: result }));
        }
      });
  }

  openEditEducation(entry: EducationEntry): void {
    this.dialog
      .open(EducationDialogComponent, { width: '480px', data: { mode: 'edit', entry } })
      .afterClosed()
      .subscribe((result?: EducationEntry) => {
        if (result) {
          this.store.dispatch(EmployeeProfileActions.updateEducation({ entry: result }));
        }
      });
  }

  removeEducation(id?: string | null): void {
    if (id) {
      this.store.dispatch(EmployeeProfileActions.removeEducation({ id }));
    }
  }

  openAddFamilyMember(): void {
    this.dialog
      .open(FamilyMemberDialogComponent, { width: '480px', data: { mode: 'add' } })
      .afterClosed()
      .subscribe((result?: FamilyMemberEntry) => {
        if (result) {
          this.store.dispatch(EmployeeProfileActions.addFamilyMember({ entry: result }));
        }
      });
  }

  openEditFamilyMember(entry: FamilyMemberEntry): void {
    this.dialog
      .open(FamilyMemberDialogComponent, { width: '480px', data: { mode: 'edit', entry } })
      .afterClosed()
      .subscribe((result?: FamilyMemberEntry) => {
        if (result) {
          this.store.dispatch(EmployeeProfileActions.updateFamilyMember({ entry: result }));
        }
      });
  }

  removeFamilyMember(id?: string | null): void {
    if (id) {
      this.store.dispatch(EmployeeProfileActions.removeFamilyMember({ id }));
    }
  }

  saveDraft(): void {
    if (this.form.invalid) {
      this.editingGeneral.set(true);
      this.form.markAllAsTouched();
      return;
    }
    this.editingGeneral.set(false);
    this.store.dispatch(EmployeeProfileActions.save({ request: this.buildSaveRequest('DRAFT') }));
  }

  reviewAndSubmit(): void {
    if (this.form.invalid) {
      this.editingGeneral.set(true);
      this.form.markAllAsTouched();
      return;
    }
    const request = this.buildSaveRequest('SUBMITTED');
    this.dialog
      .open(ReviewSubmitDialogComponent, { width: '460px', data: request })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (confirmed) {
          this.editingGeneral.set(false);
          this.store.dispatch(EmployeeProfileActions.save({ request }));
        }
      });
  }

  updateDirectly(): void {
    if (this.form.invalid) {
      this.editingGeneral.set(true);
      this.form.markAllAsTouched();
      return;
    }
    this.editingGeneral.set(false);
    this.store.dispatch(
      EmployeeProfileActions.save({ request: this.buildSaveRequest('SUBMITTED') }),
    );
  }

  initialsFor(member: FamilyMemberEntry): string {
    if (member.initials) {
      return member.initials;
    }
    return member.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 3)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  goBack(): void {
    void this.router.navigate(['/self-service/home']);
  }

  private buildSaveRequest(status: ProfileStatus): SaveEmployeeProfileRequest {
    const v = this.form.getRawValue();
    const current = this.profile();
    return {
      maritalStatus: v.maritalStatus,
      phoneCountryCode: current?.phoneCountryCode || '+855',
      phoneNumber: v.phoneNumber.trim(),
      personalEmail: v.personalEmail.trim(),
      emergencyCountryCode: current?.emergencyCountryCode || '+855',
      emergencyPhone: v.emergencyPhone.trim(),
      currentAddress: v.currentAddress.trim(),
      permanentAddress: v.permanentAddress.trim(),
      supportingDocument: current?.supportingDocument ?? null,
      status,
      educations: current?.educations ?? [],
      familyMembers: current?.familyMembers ?? [],
    };
  }
}
