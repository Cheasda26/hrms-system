import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Root component used only when the remote runs standalone (ng serve on its own port).
 * Inside hrms-host, only SelfServiceModule is loaded and the host provides the layout.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatToolbarModule, TranslatePipe],
  template: `
    <mat-toolbar>{{ 'APP.STANDALONE_TITLE' | translate }}</mat-toolbar>
    <main class="standalone-content"><router-outlet /></main>
  `,
  styles: `
    .standalone-content {
      padding: 24px;
    }
  `,
})
export class App {}
