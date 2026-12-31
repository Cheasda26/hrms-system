import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import {
  EMPTY,
  catchError,
  concatMap,
  from,
  map,
  mergeMap,
  of,
  switchMap,
  tap,
  timer,
  withLatestFrom,
} from 'rxjs';

import { EmployeeDirectoryApiService } from '../employee-directory-api.service';
import { EmployeeDirectoryActions } from './employee-directory.actions';
import { employeeDirectoryFeature } from './employee-directory.reducer';

export const SEARCH_DEBOUNCE_MS = 300;
const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ALLOWED_DOCUMENT_EXTENSIONS = new Set(['pdf', 'jpg', 'jpeg', 'png']);

@Injectable()
export class EmployeeDirectoryEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly api = inject(EmployeeDirectoryApiService);
  private readonly snackBar = inject(MatSnackBar, { optional: true });
  private readonly translate = inject(TranslateService, { optional: true });
  private readonly router = inject(Router, { optional: true });

  readonly enterList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.enterList),
      withLatestFrom(this.store.select(employeeDirectoryFeature.selectEmployeeDirectoryState)),
      concatMap(([, state]) => {
        const next: Action[] = [];
        if (!state.filtersLoaded) {
          next.push(EmployeeDirectoryActions.loadFilters());
        }
        if (!state.listLoaded) {
          next.push(EmployeeDirectoryActions.loadList());
        }
        return from(next);
      }),
    ),
  );

  readonly searchChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.setSearch, EmployeeDirectoryActions.clearFilters),
      switchMap((action) =>
        action.type === EmployeeDirectoryActions.setSearch.type
          ? timer(SEARCH_DEBOUNCE_MS).pipe(map(() => EmployeeDirectoryActions.loadList()))
          : EMPTY,
      ),
    ),
  );

  readonly filterOrPageChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        EmployeeDirectoryActions.setDepartment,
        EmployeeDirectoryActions.setBranch,
        EmployeeDirectoryActions.setPage,
        EmployeeDirectoryActions.clearFilters,
      ),
      map(() => EmployeeDirectoryActions.loadList()),
    ),
  );

  readonly loadList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.loadList),
      withLatestFrom(this.store.select(employeeDirectoryFeature.selectListQuery)),
      switchMap(([, query]) =>
        this.api.listEmployees(query).pipe(
          map((response) => EmployeeDirectoryActions.loadListSuccess({ response })),
          catchError(() =>
            of(EmployeeDirectoryActions.loadListFailure({ errorKey: 'EL.LIST.ERROR' })),
          ),
        ),
      ),
    ),
  );

  readonly loadFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.loadFilters),
      switchMap(() =>
        this.api.getFilters().pipe(
          map((response) => EmployeeDirectoryActions.loadFiltersSuccess({ response })),
          catchError(() => of(EmployeeDirectoryActions.loadFiltersFailure())),
        ),
      ),
    ),
  );

  readonly loadDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.loadDetail),
      switchMap(({ employeeId }) =>
        this.api.getEmployeeDetail(employeeId).pipe(
          map((detail) => EmployeeDirectoryActions.loadDetailSuccess({ detail })),
          catchError((err: unknown) =>
            of(
              err instanceof HttpErrorResponse && err.status === 404
                ? EmployeeDirectoryActions.loadDetailNotFound()
                : EmployeeDirectoryActions.loadDetailFailure({ errorKey: 'EL.DETAIL.ERROR' }),
            ),
          ),
        ),
      ),
    ),
  );

  readonly createEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.createEmployee),
      mergeMap(({ request }) =>
        this.api.createEmployee(request).pipe(
          map((detail) => EmployeeDirectoryActions.createEmployeeSuccess({ detail })),
          catchError(() =>
            of(EmployeeDirectoryActions.mutationFailure({ errorKey: 'EL.FEEDBACK.SAVE_ERROR' })),
          ),
        ),
      ),
    ),
  );

  readonly updateEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.updateEmployee),
      mergeMap(({ employeeId, request }) =>
        this.api.updateEmployee(employeeId, request).pipe(
          map((detail) => EmployeeDirectoryActions.updateEmployeeSuccess({ detail })),
          catchError(() =>
            of(EmployeeDirectoryActions.mutationFailure({ errorKey: 'EL.FEEDBACK.SAVE_ERROR' })),
          ),
        ),
      ),
    ),
  );

  readonly upsertProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.upsertProfile),
      mergeMap(({ employeeId, request }) =>
        this.api.upsertEmployeeProfile(employeeId, request).pipe(
          map((detail) => EmployeeDirectoryActions.upsertProfileSuccess({ detail })),
          catchError(() =>
            of(EmployeeDirectoryActions.mutationFailure({ errorKey: 'EL.FEEDBACK.SAVE_ERROR' })),
          ),
        ),
      ),
    ),
  );

  readonly uploadDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.uploadDocument),
      switchMap(({ employeeId, file }) => {
        const ext = file.name.includes('.')
          ? file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase()
          : '';
        const typeOk =
          ALLOWED_DOCUMENT_TYPES.has(file.type.toLowerCase()) &&
          ALLOWED_DOCUMENT_EXTENSIONS.has(ext);
        if (!typeOk || file.size <= 0 || file.size > MAX_DOCUMENT_BYTES) {
          return of(EmployeeDirectoryActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }));
        }
        return this.api.uploadEmployeeDocument(employeeId, file).pipe(
          map((document) => EmployeeDirectoryActions.uploadDocumentSuccess({ document })),
          catchError(() =>
            of(EmployeeDirectoryActions.uploadDocumentFailure({ errorKey: 'EP.DOC.ERROR_INVALID' })),
          ),
        );
      }),
    ),
  );

  readonly deleteEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeDirectoryActions.deleteEmployee),
      mergeMap(({ employeeId, navigateToDashboard }) =>
        this.api.deleteEmployee(employeeId).pipe(
          map(() =>
            EmployeeDirectoryActions.deleteEmployeeSuccess({ employeeId, navigateToDashboard }),
          ),
          catchError(() =>
            of(EmployeeDirectoryActions.mutationFailure({ errorKey: 'EL.FEEDBACK.SAVE_ERROR' })),
          ),
        ),
      ),
    ),
  );

  readonly refreshAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        EmployeeDirectoryActions.createEmployeeSuccess,
        EmployeeDirectoryActions.updateEmployeeSuccess,
        EmployeeDirectoryActions.deleteEmployeeSuccess,
      ),
      concatMap(() =>
        from([EmployeeDirectoryActions.loadFilters(), EmployeeDirectoryActions.loadList()]),
      ),
    ),
  );

  readonly feedback$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          EmployeeDirectoryActions.createEmployeeSuccess,
          EmployeeDirectoryActions.updateEmployeeSuccess,
          EmployeeDirectoryActions.upsertProfileSuccess,
          EmployeeDirectoryActions.deleteEmployeeSuccess,
          EmployeeDirectoryActions.mutationFailure,
        ),
        tap((action) => {
          let key = 'EL.FEEDBACK.SAVE_ERROR';
          if (action.type === EmployeeDirectoryActions.createEmployeeSuccess.type) {
            key = 'EL.FEEDBACK.CREATED';
          } else if (action.type === EmployeeDirectoryActions.updateEmployeeSuccess.type) {
            key = 'EL.FEEDBACK.UPDATED';
          } else if (action.type === EmployeeDirectoryActions.upsertProfileSuccess.type) {
            key = 'EL.FEEDBACK.PROFILE_SAVED';
          } else if (action.type === EmployeeDirectoryActions.deleteEmployeeSuccess.type) {
            key = 'EL.FEEDBACK.DELETED';
            if (action.navigateToDashboard) {
              void this.router?.navigate(['/self-service/employees']);
            }
          }
          const msg = this.translate ? this.translate.instant(key) : key;
          this.snackBar?.open(msg, undefined, { duration: 3500 });
        }),
      ),
    { dispatch: false },
  );
}
