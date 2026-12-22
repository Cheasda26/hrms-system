import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MatButtonModule, TranslatePipe],
  template: `
    <h1>404</h1>
    <p>{{ 'ERRORS.NOT_FOUND' | translate }}</p>
    <a mat-flat-button routerLink="/">{{ 'ERRORS.BACK_HOME' | translate }}</a>
  `,
})
export class NotFoundPage {}
