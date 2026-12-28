import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, effect, inject, signal } from '@angular/core';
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

  readonly profile = this.store.selectSignal(employeeProfileFeature.selectData);
  readonly loading = this.store.selectSignal(employeeProfileFeature.selectLoading);
  readonly saving = this.store.selectSignal(employeeProfileFeature.selectSaving);
  readonly documentUploading = this.store.selectSignal(
    employeeProfileFeature.selectDocumentUploading,
  );
  readonly docErrorKey = this.store.selectSignal(employeeProfileFeature.selectDocErrorKey);

  readonly maritalStatuses: MaritalStatus[] = ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'];
  readonly editingGeneral = signal(false);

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
      .open<EducationDialogComponent, EducationEntry | null, EducationEntry>(
        EducationDialogComponent,
        { data: null },
      )
      .afterClosed()
      .subscribe((entry) => {
        if (entry) {
          this.store.dispatch(EmployeeProfileActions.addEducation({ entry }));
        }
      });
  }

  openEditEducation(entry: EducationEntry): void {
    this.dialog
      .open<EducationDialogComponent, EducationEntry, EducationEntry>(EducationDialogComponent, {
        data: entry,
      })
      .afterClosed()
      .subscribe((updated) => {
        if (updated) {
          this.store.dispatch(EmployeeProfileActions.updateEducation({ entry: updated }));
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
      .open<FamilyMemberDialogComponent, FamilyMemberEntry | null, FamilyMemberEntry>(
        FamilyMemberDialogComponent,
        { data: null },
      )
      .afterClosed()
      .subscribe((entry) => {
        if (entry) {
          this.store.dispatch(EmployeeProfileActions.addFamilyMember({ entry }));
        }
      });
  }

  openEditFamilyMember(entry: FamilyMemberEntry): void {
    this.dialog
      .open<FamilyMemberDialogComponent, FamilyMemberEntry, FamilyMemberEntry>(
        FamilyMemberDialogComponent,
        { data: entry },
      )
      .afterClosed()
      .subscribe((updated) => {
        if (updated) {
          this.store.dispatch(EmployeeProfileActions.updateFamilyMember({ entry: updated }));
        }
      });
  }

  removeFamilyMember(id?: string | null): void {
    if (id) {
      this.store.dispatch(EmployeeProfileActions.removeFamilyMember({ id }));
    }
  }

  initialsFor(member: FamilyMemberEntry): string {
    return member.initials || FamilyMemberDialogComponent.computeInitials(member.fullName);
  }

  toggleEditGeneral(): void {
    this.editingGeneral.update((v) => !v);
  }

  saveDraft(): void {
    if (this.form.invalid) {
      this.editingGeneral.set(true);
      this.form.markAllAsTouched();
      return;
    }
    this.editingGeneral.set(false);
    this.store.dispatch(EmployeeProfileActions.save({ request: this.buildRequest('DRAFT') }));
  }

  reviewAndSubmit(): void {
    if (this.form.invalid) {
      this.editingGeneral.set(true);
      this.form.markAllAsTouched();
      return;
    }
    const request = this.buildRequest('SUBMITTED');
    this.dialog
      .open<ReviewSubmitDialogComponent, SaveEmployeeProfileRequest, boolean>(
        ReviewSubmitDialogComponent,
        { data: request },
      )
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.editingGeneral.set(false);
          this.store.dispatch(EmployeeProfileActions.save({ request }));
        }
      });
  }

  goBack(): void {
    void this.router.navigate(['/self-service/home']);
  }

  private buildRequest(status: ProfileStatus): SaveEmployeeProfileRequest {
    const raw = this.form.getRawValue();
    const current = this.profile();
    return {
      maritalStatus: raw.maritalStatus,
      phoneCountryCode: current?.phoneCountryCode || '+855',
      phoneNumber: raw.phoneNumber.trim(),
      personalEmail: raw.personalEmail.trim(),
      emergencyCountryCode: current?.emergencyCountryCode || '+855',
      emergencyPhone: raw.emergencyPhone.trim(),
      currentAddress: raw.currentAddress.trim(),
      permanentAddress: raw.permanentAddress.trim(),
      supportingDocument: current?.supportingDocument ?? null,
      status,
      educations: current?.educations ?? [],
      familyMembers: current?.familyMembers ?? [],
    };
  }
}
