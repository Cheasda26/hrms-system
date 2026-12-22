import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { TranslateService } from '@ngx-translate/core';
import { catchError, map, of, switchMap, tap } from 'rxjs';

import { EmployeeProfileApiService } from '../employee-profile-api.service';
import { EmployeeProfileActions } from './employee-profile.actions';

@Injectable()
export class EmployeeProfileEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(EmployeeProfileApiService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly translate = inject(TranslateService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeProfileActions.load),
      switchMap(() =>
        this.api.load().pipe(
          map((data) => EmployeeProfileActions.loadSuccess({ data })),
          catchError((error: HttpErrorResponse) =>
            of(EmployeeProfileActions.loadFailure({ error: error.message })),
          ),
        ),
      ),
    ),
  );

  save$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeProfileActions.save),
      switchMap(({ request }) =>
        this.api.save(request).pipe(
          map((data) => EmployeeProfileActions.saveSuccess({ data })),
          catchError((error: HttpErrorResponse) =>
            of(EmployeeProfileActions.saveFailure({ error: error.message })),
          ),
        ),
      ),
    ),
  );

  saveFeedback$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EmployeeProfileActions.saveSuccess, EmployeeProfileActions.saveFailure),
        tap((action) => {
          const success = action.type === EmployeeProfileActions.saveSuccess.type;
          const key = success
            ? action.data.status === 'SUBMITTED'
              ? 'EP.FEEDBACK.SUBMITTED'
              : 'EP.FEEDBACK.DRAFT_SAVED'
            : 'EP.FEEDBACK.ERROR';
          this.snackBar.open(this.translate.instant(key), undefined, { duration: 4000 });
        }),
      ),
    { dispatch: false },
  );

  uploadDocument$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeProfileActions.uploadDocument),
      switchMap(({ file }) => {
        const allowed = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type);
        if (!allowed) {
          return of(EmployeeProfileActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }));
        }
        if (file.size > 5 * 1024 * 1024) {
          return of(EmployeeProfileActions.rejectDocument({ errorKey: 'EP.DOC.ERROR_INVALID' }));
        }
        return this.api.uploadDocument(file).pipe(
          map((document) => EmployeeProfileActions.uploadDocumentSuccess({ document })),
          catchError((error: HttpErrorResponse) =>
            of(EmployeeProfileActions.uploadDocumentFailure({ error: error.message })),
          ),
        );
      }),
    ),
  );

  documentFeedback$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EmployeeProfileActions.uploadDocumentFailure, EmployeeProfileActions.rejectDocument),
        tap((action) => {
          const key =
            action.type === EmployeeProfileActions.rejectDocument.type
              ? action.errorKey
              : 'EP.DOC.ERROR_INVALID';
          this.snackBar.open(this.translate.instant(key), undefined, {
            duration: 4000,
            panelClass: ['error-snackbar'],
          });
        }),
      ),
    { dispatch: false },
  );
}
