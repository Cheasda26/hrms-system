import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import {
  ConfirmDeleteDialogComponent,
  ConfirmDeleteDialogData,
} from './dialogs/confirm-delete-dialog.component';
import {
  EmployeeJobDialogComponent,
  EmployeeJobDialogData,
} from './dialogs/employee-job-dialog.component';
import { EmployeeDirectoryApiService } from './employee-directory-api.service';
import { EmployeeDirectoryActions } from './store/employee-directory.actions';
import { EmployeeSummary, SaveEmployeeJobRequest } from './store/employee-directory.models';
import { employeeDirectoryFeature } from './store/employee-directory.reducer';

@Component({
  selector: 'ess-employee-list-page',
  imports: [
    TranslatePipe,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressBarModule,
    MatTableModule,
    MatPaginatorModule,
  ],
  templateUrl: './employee-list.page.html',
  styleUrl: './employee-list.page.scss',
})
export class EmployeeListPage implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly api = inject(EmployeeDirectoryApiService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly translate = inject(TranslateService);

  readonly displayedColumns = [
    'employeeCode',
    'fullName',
    'position',
    'department',
    'branch',
    'actions',
  ] as const;

  readonly items = this.store.selectSignal(employeeDirectoryFeature.selectItems);
  readonly totalElements = this.store.selectSignal(employeeDirectoryFeature.selectTotalElements);
  readonly page = this.store.selectSignal(employeeDirectoryFeature.selectPage);
  readonly size = this.store.selectSignal(employeeDirectoryFeature.selectSize);
  readonly search = this.store.selectSignal(employeeDirectoryFeature.selectSearch);
  readonly department = this.store.selectSignal(employeeDirectoryFeature.selectDepartment);
  readonly branch = this.store.selectSignal(employeeDirectoryFeature.selectBranch);
  readonly departments = this.store.selectSignal(employeeDirectoryFeature.selectDepartments);
  readonly branches = this.store.selectSignal(employeeDirectoryFeature.selectBranches);
  readonly listLoading = this.store.selectSignal(employeeDirectoryFeature.selectListLoading);
  readonly listErrorKey = this.store.selectSignal(employeeDirectoryFeature.selectListErrorKey);

  ngOnInit(): void {
    this.store.dispatch(EmployeeDirectoryActions.enterList());
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.store.dispatch(EmployeeDirectoryActions.setSearch({ search: value }));
  }

  onDepartmentChange(department: string): void {
    this.store.dispatch(EmployeeDirectoryActions.setDepartment({ department }));
  }

  onBranchChange(branch: string): void {
    this.store.dispatch(EmployeeDirectoryActions.setBranch({ branch }));
  }

  onPageChange(event: PageEvent): void {
    this.store.dispatch(
      EmployeeDirectoryActions.setPage({
        page: event.pageIndex,
        size: event.pageSize,
      }),
    );
  }

  clearFilters(): void {
    this.store.dispatch(EmployeeDirectoryActions.clearFilters());
  }

  retry(): void {
    this.store.dispatch(EmployeeDirectoryActions.loadList());
  }

  openEmployee(employeeId: string): void {
    void this.router.navigate(['/self-service/employees', employeeId]);
  }

  openCreateEmployee(): void {
    this.dialog
      .open<EmployeeJobDialogComponent, EmployeeJobDialogData, SaveEmployeeJobRequest>(
        EmployeeJobDialogComponent,
        { data: { mode: 'create' } },
      )
      .afterClosed()
      .subscribe((request) => {
        if (request) {
          this.store.dispatch(EmployeeDirectoryActions.createEmployee({ request }));
        }
      });
  }

  openEditEmployee(row: EmployeeSummary): void {
    const openDialogWith = (initial: SaveEmployeeJobRequest) => {
      this.dialog
        .open<EmployeeJobDialogComponent, EmployeeJobDialogData, SaveEmployeeJobRequest>(
          EmployeeJobDialogComponent,
          { data: { mode: 'edit', initial } },
        )
        .afterClosed()
        .subscribe((request) => {
          if (request) {
            this.store.dispatch(
              EmployeeDirectoryActions.updateEmployee({
                employeeId: row.employeeId,
                request,
              }),
            );
          }
        });
    };

    this.api.getEmployeeDetail(row.employeeId).subscribe({
      next: (detail) =>
        openDialogWith({
          employeeCode: detail.employeeCode,
          fullName: detail.fullName,
          position: detail.position,
          department: detail.department,
          branch: detail.branch,
          workEmail: detail.workEmail,
          joinDate: detail.joinDate,
        }),
      error: () => {
        this.snackBar.open(
          this.translate.instant('EL.DETAIL.ERROR'),
          undefined,
          { duration: 3500 },
        );
      },
    });
  }

  confirmDeleteEmployee(row: EmployeeSummary): void {
    this.dialog
      .open<ConfirmDeleteDialogComponent, ConfirmDeleteDialogData, boolean>(
        ConfirmDeleteDialogComponent,
        { data: { name: row.fullName, code: row.employeeCode } },
      )
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.store.dispatch(
            EmployeeDirectoryActions.deleteEmployee({ employeeId: row.employeeId }),
          );
        }
      });
  }
}
