import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { TranslateService, TranslationObject } from '@ngx-translate/core';

declare const __webpack_public_path__: string;

/**
 * Merges this remote's translation files into the (shared, singleton) TranslateService.
 *
 * When the remote runs inside hrms-host, the host's TranslateHttpLoader only knows
 * the host's own `assets/i18n/*.json`. This service loads the remote's files from the
 * remote's own origin (webpack public path) so its keys resolve inside the host too.
 */
@Injectable({ providedIn: 'root' })
export class RemoteI18nService {
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly loaded = new Set<string>();
  private initialised = false;

  /** Base URL the remote was served from, e.g. http://localhost:4203/ */
  readonly baseUrl: string =
    typeof __webpack_public_path__ === 'string' && __webpack_public_path__
      ? __webpack_public_path__
      : '/';

  init(): void {
    if (this.initialised) {
      return;
    }
    this.initialised = true;
    const lang = this.translate.getCurrentLang() || this.translate.getFallbackLang() || 'en';
    this.load(lang);
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => this.load(event.lang));
  }

  private load(lang: string): void {
    if (this.loaded.has(lang)) {
      return;
    }
    this.loaded.add(lang);
    this.http
      .get<TranslationObject>(`${this.baseUrl}assets/i18n/${lang}.json`)
      .subscribe({
        next: (translations) => this.translate.setTranslation(lang, translations, true),
        error: () => this.loaded.delete(lang),
      });
  }
}
