import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';
import { distinctUntilChanged, map } from 'rxjs';

import { EducationDialogComponent } from '../profile/dialogs/education-dialog.component';
import { FamilyMemberDialogComponent } from '../profile/dialogs/family-member-dialog.component';
import {
  EducationEntry,
  FamilyMemberEntry,
  MaritalStatus,
  ProfileStatus,
  SaveEmployeeProfileRequest,
} from '../profile/store/employee-profile.models';
import {
  ConfirmDeleteDialogComponent,
  ConfirmDeleteDialogData,
} from './dialogs/confirm-delete-dialog.component';
import {
  EmployeeJobDialogComponent,
  EmployeeJobDialogData,
} from './dialogs/employee-job-dialog.component';
import { EmployeeDirectoryActions } from './store/employee-directory.actions';
import { SaveEmployeeJobRequest } from './store/employee-directory.models';
import { employeeDirectoryFeature } from './store/employee-directory.reducer';

@Component({
  selector: 'ess-employee-detail-page',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    RouterLink,
    TranslatePipe,
    MatCardModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressBarModule,
  ],
  templateUrl: './employee-detail.page.html',
  styleUrl: './employee-detail.page.scss',
})
export class EmployeeDetailPage implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  readonly employee = this.store.selectSignal(employeeDirectoryFeature.selectSelectedEmployee);
  readonly detailLoading = this.store.selectSignal(employeeDirectoryFeature.selectDetailLoading);
  readonly detailNotFound = this.store.selectSignal(employeeDirectoryFeature.selectDetailNotFound);
  readonly detailErrorKey = this.store.selectSignal(employeeDirectoryFeature.selectDetailErrorKey);
  readonly mutating = this.store.selectSignal(employeeDirectoryFeature.selectMutating);

  readonly editingProfile = signal(false);
  readonly draftEducations = signal<EducationEntry[]>([]);
  readonly draftFamily = signal<FamilyMemberEntry[]>([]);

  readonly maritalStatuses: MaritalStatus[] = ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'];
  readonly profileStatuses: ProfileStatus[] = ['DRAFT', 'SUBMITTED'];

  readonly profileForm = this.fb.nonNullable.group({
    maritalStatus: ['SINGLE' as MaritalStatus, [Validators.required]],
    phoneNumber: ['', [Validators.required]],
    personalEmail: ['', [Validators.required, Validators.email]],
    emergencyPhone: ['', [Validators.required]],
    currentAddress: ['', [Validators.required]],
    permanentAddress: ['', [Validators.required]],
    status: ['SUBMITTED' as ProfileStatus, [Validators.required]],
  });

  readonly currentEmployeeId = signal('');
  private autoOpenProfileEdit = false;

  constructor() {
    effect(() => {
      const emp = this.employee();
      if (emp && this.autoOpenProfileEdit) {
        this.autoOpenProfileEdit = false;
        this.startEditingProfile();
      }
    });
  }

  ngOnInit(): void {
    if (this.route.queryParamMap) {
      this.route.queryParamMap
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((qp) => {
          if (qp.get('edit') === 'profile') {
            if (this.employee()) {
              this.startEditingProfile();
            } else {
              this.autoOpenProfileEdit = true;
            }
          }
        });
    }

    this.route.paramMap
      .pipe(
        map((params) => params.get('employeeId') ?? ''),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((employeeId) => {
        this.currentEmployeeId.set(employeeId);
        this.editingProfile.set(false);
        if (employeeId) {
          this.store.dispatch(EmployeeDirectoryActions.loadDetail({ employeeId }));
        }
      });
  }

  goBack(): void {
    void this.router.navigate(['/self-service/employees']);
  }

  retry(): void {
    if (this.currentEmployeeId()) {
      this.store.dispatch(
        EmployeeDirectoryActions.loadDetail({ employeeId: this.currentEmployeeId() }),
      );
    }
  }

  openEditJob(): void {
    const emp = this.employee();
    if (!emp) {
      return;
    }
    this.dialog
      .open<EmployeeJobDialogComponent, EmployeeJobDialogData, SaveEmployeeJobRequest>(
        EmployeeJobDialogComponent,
        {
          data: {
            mode: 'edit',
            initial: {
              employeeCode: emp.employeeCode,
              fullName: emp.fullName,
              position: emp.position,
              department: emp.department,
              branch: emp.branch,
              workEmail: emp.workEmail,
              joinDate: emp.joinDate,
            },
          },
        },
      )
      .afterClosed()
      .subscribe((request) => {
        if (request) {
          this.store.dispatch(
            EmployeeDirectoryActions.updateEmployee({
              employeeId: emp.employeeId,
              request,
            }),
          );
        }
      });
  }

  confirmDelete(): void {
    const emp = this.employee();
    if (!emp) {
      return;
    }
    this.dialog
      .open<ConfirmDeleteDialogComponent, ConfirmDeleteDialogData, boolean>(
        ConfirmDeleteDialogComponent,
        { data: { name: emp.fullName, code: emp.employeeCode } },
      )
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.store.dispatch(
            EmployeeDirectoryActions.deleteEmployee({
              employeeId: emp.employeeId,
              navigateToDashboard: true,
            }),
          );
        }
      });
  }

  startEditingProfile(): void {
    const prof = this.employee()?.profile;
    this.profileForm.reset({
      maritalStatus: prof?.maritalStatus ?? 'SINGLE',
      phoneNumber: prof?.phoneNumber ?? '',
      personalEmail: prof?.personalEmail ?? '',
      emergencyPhone: prof?.emergencyPhone ?? '',
      currentAddress: prof?.currentAddress ?? '',
      permanentAddress: prof?.permanentAddress ?? '',
      status: prof?.status ?? 'SUBMITTED',
    });
    this.draftEducations.set([...(prof?.educations ?? [])]);
    this.draftFamily.set([...(prof?.familyMembers ?? [])]);
    this.editingProfile.set(true);
  }

  cancelEditingProfile(): void {
    this.editingProfile.set(false);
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
          this.draftEducations.update((list) => [...list, entry]);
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
          this.draftEducations.update((list) =>
            list.map((item) => (item.id === updated.id ? updated : item)),
          );
        }
      });
  }

  removeEducation(id?: string | null): void {
    this.draftEducations.update((list) => list.filter((item) => item.id !== id));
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
          this.draftFamily.update((list) => [...list, entry]);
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
          this.draftFamily.update((list) =>
            list.map((item) => (item.id === updated.id ? updated : item)),
          );
        }
      });
  }

  removeFamilyMember(id?: string | null): void {
    this.draftFamily.update((list) => list.filter((item) => item.id !== id));
  }

  saveProfile(): void {
    const emp = this.employee();
    if (!emp) {
      return;
    }
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    const raw = this.profileForm.getRawValue();
    const request: SaveEmployeeProfileRequest = {
      maritalStatus: raw.maritalStatus,
      phoneCountryCode: emp.profile?.phoneCountryCode || '+855',
      phoneNumber: raw.phoneNumber.trim(),
      personalEmail: raw.personalEmail.trim(),
      emergencyCountryCode: emp.profile?.emergencyCountryCode || '+855',
      emergencyPhone: raw.emergencyPhone.trim(),
      currentAddress: raw.currentAddress.trim(),
      permanentAddress: raw.permanentAddress.trim(),
      supportingDocument: emp.profile?.supportingDocument ?? null,
      status: raw.status,
      educations: this.draftEducations(),
      familyMembers: this.draftFamily(),
    };
    this.store.dispatch(
      EmployeeDirectoryActions.upsertProfile({ employeeId: emp.employeeId, request }),
    );
    this.editingProfile.set(false);
  }

  initialsFor(fullName: string, initials?: string): string {
    if (initials && initials.trim()) {
      return initials.trim();
    }
    return fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .map((part) => part[0].toUpperCase())
      .join('');
  }
}
