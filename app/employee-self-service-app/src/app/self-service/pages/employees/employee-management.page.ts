import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import { EmployeeDetailPage } from './employee-detail.page';
import { EmployeeListPage } from './employee-list.page';

@Component({
  selector: 'ess-employee-management-page',
  imports: [EmployeeListPage, EmployeeDetailPage],
  template: `
    @if (selectedEmployeeId()) {
      <ess-employee-detail-page />
    } @else {
      <ess-employee-list-page />
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
  `,
})
export class EmployeeManagementPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedEmployeeId = signal('');

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.selectedEmployeeId.set(params.get('employeeId') ?? '');
    });
  }
}
