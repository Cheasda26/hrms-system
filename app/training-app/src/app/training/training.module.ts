import { NgModule, inject } from '@angular/core';
import { RouterModule } from '@angular/router';

import { RemoteI18nService } from '../core/i18n/remote-i18n.service';
import { TRAINING_ROUTES } from './training.routes';

/**
 * Federated entry point exposed as `./TrainingModule` (see webpack.config.js).
 * The host lazy-loads it under `/training`. Everything inside is standalone.
 */
@NgModule({
  imports: [RouterModule.forChild(TRAINING_ROUTES)],
})
export class TrainingModule {
  constructor() {
    inject(RemoteI18nService).init();
  }
}
