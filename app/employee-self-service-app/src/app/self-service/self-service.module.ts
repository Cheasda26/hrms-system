import { NgModule, inject } from '@angular/core';
import { RouterModule } from '@angular/router';

import { RemoteI18nService } from '../core/i18n/remote-i18n.service';
import { SELF_SERVICE_ROUTES } from './self-service.routes';

/**
 * Federated entry point exposed as `./SelfServiceModule` (see webpack.config.js).
 * The host lazy-loads it under `/self-service`. Everything inside is standalone.
 */
@NgModule({
  imports: [RouterModule.forChild(SELF_SERVICE_ROUTES)],
})
export class SelfServiceModule {
  constructor() {
    inject(RemoteI18nService).init();
  }
}
