import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'ess-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatTabsModule, TranslatePipe],
  template: `
    <nav mat-tab-nav-bar [tabPanel]="panel" class="ess-tabs">
      @for (link of links; track link.path) {
        <a
          mat-tab-link
          [routerLink]="link.path"
          routerLinkActive
          #rla="routerLinkActive"
          [active]="rla.isActive"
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
  readonly links = [
    { path: 'home', labelKey: 'ESS.NAV.HOME' },
    { path: 'dashboard', labelKey: 'ESS.NAV.DASHBOARD' },
    { path: 'profile', labelKey: 'ESS.NAV.PROFILE' },
  ];
}
