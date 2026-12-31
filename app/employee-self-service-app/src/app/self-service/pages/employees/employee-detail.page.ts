import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';
import { distinctUntilChanged, map } from 'rxjs';

import { selectIsHrUser } from '../../core/auth/ess-auth.selectors';
import { EducationDialogComponent } from '../profile/dialogs/education-dialog.component';
import { FamilyMemberDialogComponent } from '../profile/dialogs/family-member-dialog.component';
import {
  EducationEntry,
  FamilyMemberEntry,
  MaritalStatus,
  ProfileStatus,
  SaveEmployeeProfileRequest,
} from '../profile/store/employee-profile.models';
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
    MatExpansionModule,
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

  readonly isHr = this.store.selectSignal(selectIsHrUser);
  readonly employee = this.store.selectSignal(employeeDirectoryFeature.selectSelectedEmployee);
  readonly detailLoading = this.store.selectSignal(employeeDirectoryFeature.selectDetailLoading);
  readonly detailNotFound = this.store.selectSignal(employeeDirectoryFeature.selectDetailNotFound);
  readonly detailErrorKey = this.store.selectSignal(employeeDirectoryFeature.selectDetailErrorKey);
  readonly mutating = this.store.selectSignal(employeeDirectoryFeature.selectMutating);
  readonly documentUploading = this.store.selectSignal(
    employeeDirectoryFeature.selectDocumentUploading,
  );
  readonly uploadedDocument = this.store.selectSignal(
    employeeDirectoryFeature.selectUploadedDocument,
  );
  readonly docErrorKey = this.store.selectSignal(employeeDirectoryFeature.selectDocErrorKey);

  readonly attachedDocument = computed(
    () => this.uploadedDocument() ?? this.employee()?.profile?.supportingDocument ?? null,
  );

  readonly editMode = signal(false);
  readonly canEdit = computed(() => this.isHr() && this.editMode());
  readonly editingJob = signal(false);
  readonly editingGeneral = signal(false);
  readonly draftEducations = signal<EducationEntry[]>([]);
  readonly draftFamily = signal<FamilyMemberEntry[]>([]);

  readonly maritalStatuses: MaritalStatus[] = ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'];

  readonly jobForm = this.fb.nonNullable.group({
    employeeCode: ['', [Validators.required]],
    fullName: ['', [Validators.required]],
    position: ['', [Validators.required]],
    department: ['', [Validators.required]],
    branch: ['', [Validators.required]],
    workEmail: ['', [Validators.required, Validators.email]],
    joinDate: ['', [Validators.required]],
  });

  readonly profileForm = this.fb.nonNullable.group({
    maritalStatus: ['SINGLE' as MaritalStatus, [Validators.required]],
    phoneNumber: ['', [Validators.required]],
    personalEmail: ['', [Validators.required, Validators.email]],
    emergencyPhone: ['', [Validators.required]],
    currentAddress: ['', [Validators.required]],
    permanentAddress: ['', [Validators.required]],
  });

  readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  readonly currentEmployeeId = signal('');
  private hydratedEmployeeId: string | null = null;
  private autoOpenGeneralEdit = false;

  constructor() {
    effect(() => {
      const emp = this.employee();
      if (!emp) {
        this.hydratedEmployeeId = null;
        return;
      }
      if (emp.employeeId !== this.hydratedEmployeeId) {
        this.hydratedEmployeeId = emp.employeeId;
        this.jobForm.reset(
          {
            employeeCode: emp.employeeCode,
            fullName: emp.fullName,
            position: emp.position,
            department: emp.department,
            branch: emp.branch,
            workEmail: emp.workEmail,
            joinDate: emp.joinDate,
          },
          { emitEvent: false },
        );
        const p = emp.profile;
        this.profileForm.reset(
          {
            maritalStatus: p?.maritalStatus ?? 'SINGLE',
            phoneNumber: p?.phoneNumber ?? '',
            personalEmail: p?.personalEmail ?? emp.workEmail,
            emergencyPhone: p?.emergencyPhone ?? '',
            currentAddress: p?.currentAddress ?? '',
            permanentAddress: p?.permanentAddress ?? '',
          },
          { emitEvent: false },
        );
        this.draftEducations.set(p ? p.educations.map((e) => ({ ...e })) : []);
        this.draftFamily.set(p ? p.familyMembers.map((f) => ({ ...f })) : []);
        this.editingJob.set(false);
        this.editingGeneral.set(this.canEdit() && (this.autoOpenGeneralEdit || !p));
        this.autoOpenGeneralEdit = false;
      }
    });
  }

  ngOnInit(): void {
    if (this.route.queryParamMap) {
      this.route.queryParamMap
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((qp) => {
          const wantsEdit = qp.get('mode') === 'edit' || qp.get('edit') === 'profile';
          this.editMode.set(wantsEdit);
          if (wantsEdit && this.isHr()) {
            if (this.employee()) {
              this.editingGeneral.set(true);
            } else {
              this.autoOpenGeneralEdit = true;
            }
          } else {
            this.editingGeneral.set(false);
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
        this.hydratedEmployeeId = null;
        this.editingGeneral.set(false);
        if (employeeId) {
          this.store.dispatch(EmployeeDirectoryActions.loadDetail({ employeeId }));
        }
      });
  }

  enterEditMode(): void {
    if (!this.isHr()) {
      return;
    }
    this.editMode.set(true);
  }

  toggleEditJob(): void {
    if (!this.canEdit()) {
      return;
    }
    if (this.editingJob()) {
      if (this.jobForm.invalid) {
        this.jobForm.markAllAsTouched();
        return;
      }
      this.saveJobIfDirty();
      this.editingJob.set(false);
    } else {
      this.editingJob.set(true);
    }
  }

  toggleEditGeneral(): void {
    if (!this.canEdit()) {
      return;
    }
    this.editingGeneral.update((v) => !v);
  }

  onRetry(): void {
    const id = this.currentEmployeeId();
    if (id) {
      this.store.dispatch(EmployeeDirectoryActions.loadDetail({ employeeId: id }));
    }
  }

  onBackToList(): void {
    void this.router.navigate(['/self-service/employees']);
  }

  private saveJobIfDirty(): void {
    const emp = this.employee();
    if (!emp || !this.jobForm.dirty || this.jobForm.invalid) {
      return;
    }
    const v = this.jobForm.getRawValue();
    const request: SaveEmployeeJobRequest = {
      employeeCode: v.employeeCode.trim(),
      fullName: v.fullName.trim(),
      position: v.position.trim(),
      department: v.department.trim(),
      branch: v.branch.trim(),
      workEmail: v.workEmail.trim(),
      joinDate: v.joinDate.trim(),
    };
    this.jobForm.markAsPristine();
    this.store.dispatch(
      EmployeeDirectoryActions.updateEmployee({
        employeeId: emp.employeeId,
        request,
      }),
    );
  }

  triggerFileUpload(): void {
    this.fileInputRef()?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const emp = this.employee();
    if (file && emp) {
      this.store.dispatch(
        EmployeeDirectoryActions.uploadDocument({ employeeId: emp.employeeId, file }),
      );
      input.value = '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onFileDropped(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    const emp = this.employee();
    if (file && emp) {
      this.store.dispatch(
        EmployeeDirectoryActions.uploadDocument({ employeeId: emp.employeeId, file }),
      );
    }
  }

  openAddEducation(): void {
    this.dialog
      .open(EducationDialogComponent, { width: '480px', data: { mode: 'add' } })
      .afterClosed()
      .subscribe((result?: EducationEntry) => {
        if (result) {
          this.draftEducations.update((list) => [
            ...list,
            { ...result, id: result.id ?? `edu-${Date.now()}` },
          ]);
        }
      });
  }

  openEditEducation(edu: EducationEntry): void {
    this.dialog
      .open(EducationDialogComponent, { width: '480px', data: { mode: 'edit', entry: edu } })
      .afterClosed()
      .subscribe((result?: EducationEntry) => {
        if (result) {
          this.draftEducations.update((list) =>
            list.map((e) => (e.id === edu.id ? { ...result, id: edu.id } : e)),
          );
        }
      });
  }

  removeEducation(id?: string): void {
    if (!id) {
      return;
    }
    this.draftEducations.update((list) => list.filter((e) => e.id !== id));
  }

  openAddFamilyMember(): void {
    this.dialog
      .open(FamilyMemberDialogComponent, { width: '480px', data: { mode: 'add' } })
      .afterClosed()
      .subscribe((result?: FamilyMemberEntry) => {
        if (result) {
          this.draftFamily.update((list) => [
            ...list,
            { ...result, id: result.id ?? `fam-${Date.now()}` },
          ]);
        }
      });
  }

  openEditFamilyMember(member: FamilyMemberEntry): void {
    this.dialog
      .open(FamilyMemberDialogComponent, { width: '480px', data: { mode: 'edit', entry: member } })
      .afterClosed()
      .subscribe((result?: FamilyMemberEntry) => {
        if (result) {
          this.draftFamily.update((list) =>
            list.map((f) => (f.id === member.id ? { ...result, id: member.id } : f)),
          );
        }
      });
  }

  removeFamilyMember(id?: string): void {
    if (!id) {
      return;
    }
    this.draftFamily.update((list) => list.filter((f) => f.id !== id));
  }

  updateEmployeeInfo(): void {
    const emp = this.employee();
    if (!emp) {
      return;
    }
    if (this.jobForm.invalid) {
      this.editingJob.set(true);
      this.jobForm.markAllAsTouched();
      return;
    }
    if (this.profileForm.invalid) {
      this.editingGeneral.set(true);
      this.profileForm.markAllAsTouched();
      return;
    }
    this.saveJobIfDirty();
    this.editingJob.set(false);
    this.editingGeneral.set(false);
    this.store.dispatch(
      EmployeeDirectoryActions.upsertProfile({
        employeeId: emp.employeeId,
        request: this.buildSaveRequest('SUBMITTED'),
      }),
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

  private buildSaveRequest(status: ProfileStatus): SaveEmployeeProfileRequest {
    const v = this.profileForm.getRawValue();
    const existing = this.employee()?.profile;
    return {
      maritalStatus: v.maritalStatus,
      phoneCountryCode: existing?.phoneCountryCode ?? '+855',
      phoneNumber: v.phoneNumber.trim(),
      personalEmail: v.personalEmail.trim(),
      emergencyCountryCode: existing?.emergencyCountryCode ?? '+855',
      emergencyPhone: v.emergencyPhone.trim(),
      currentAddress: v.currentAddress.trim(),
      permanentAddress: v.permanentAddress.trim(),
      supportingDocument: this.attachedDocument(),
      status,
      educations: this.draftEducations(),
      familyMembers: this.draftFamily(),
    };
  }
}
