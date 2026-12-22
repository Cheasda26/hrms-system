import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';

import { AuthService } from './core/auth/auth.service';

export interface NavItem {
  path: string;
  labelKey: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatButtonToggleModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
    TranslatePipe,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly activeLang = signal<string>(
    this.translate.getCurrentLang() || this.translate.getFallbackLang() || 'en',
  );
  readonly currentPath = signal<string>(this.router.url || '/');

  readonly navItems: NavItem[] = [
    { path: '/', labelKey: 'NAV.HOME', icon: 'home' },
    { path: '/self-service', labelKey: 'NAV.SELF_SERVICE', icon: 'person_outline' },
    { path: '/training', labelKey: 'NAV.TRAINING', icon: 'school' },
  ];

  readonly pageTitleKey = computed(() => {
    const url = this.currentPath();
    if (url.startsWith('/self-service')) {
      return 'NAV.SELF_SERVICE';
    }
    if (url.startsWith('/training')) {
      return 'NAV.TRAINING';
    }
    return 'HOME.PAGE_TITLE';
  });

  readonly primaryRoleKey = computed(() => {
    const roles = this.auth.currentUser()?.roles ?? [];
    return roles.includes('HR') ? 'ROLE.HR' : 'ROLE.EMPLOYEE';
  });

  constructor() {
    this.document.documentElement.lang = this.activeLang();
    this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe((e) => {
      this.activeLang.set(e.lang);
      this.document.documentElement.lang = e.lang;
    });
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => this.currentPath.set(e.urlAfterRedirects));
  }

  useLanguage(lang: string): void {
    this.activeLang.set(lang);
    this.document.documentElement.lang = lang;
    this.translate.use(lang);
  }

  logout(): void {
    this.auth.logout();
  }
}
