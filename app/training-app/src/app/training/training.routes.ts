import { Routes } from '@angular/router';

import { TrainingHomePage } from './pages/home/training-home.page';

export const TRAINING_ROUTES: Routes = [
  { path: '', component: TrainingHomePage },
  // Training features (request workflow, master data, admin) are added
  // only after their specs are Approved (see AGENTS.md).
];
