import { Component, computed, inject } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';

import { selectIsHrUser } from '../core/auth/ess-auth.selectors';

@Component({
  selector: 'ess-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatTabsModule, TranslatePipe],
  template: `
    <nav mat-tab-nav-bar [tabPanel]="panel" class="ess-tabs">
      @for (link of links(); track link.path) {
        <a
          mat-tab-link
          [routerLink]="link.path"
          routerLinkActive
          #rla="routerLinkActive"
          [active]="rla.isActive"
          [attr.data-testid]="'ess-tab-' + link.path"
        >
          {{ link.labelKey | translate }}
        </a>
      }
    </nav>
    <mat-tab-nav-panel #panel>
      <div class="ess-content">
        <router-outlet />
      </div>
    </mat-tab-nav-panel>
  `,
  styles: `
    .ess-tabs {
      background: var(--hrms-surface-card);
      border: 1px solid var(--hrms-border);
      border-radius: 14px;
      padding: 0 8px;
      overflow: hidden;
    }
    .ess-content {
      padding-top: 16px;
    }
  `,
})
export class EssLayoutComponent {
  private readonly store = inject(Store);
  private readonly isHr = this.store.selectSignal(selectIsHrUser);
  readonly links = computed(() => [
    { path: 'home', labelKey: 'ESS.NAV.HOME' },
    { path: 'dashboard', labelKey: 'ESS.NAV.DASHBOARD' },
    ...(this.isHr() ? [{ path: 'employees', labelKey: 'ESS.NAV.EMPLOYEES' }] : []),
    { path: 'profile', labelKey: 'ESS.NAV.PROFILE' },
  ]);
}
