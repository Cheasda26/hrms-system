import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'training-home-page',
  imports: [MatCardModule, TranslatePipe],
  template: `
    <h1>{{ 'TRAINING.TITLE' | translate }}</h1>
    <mat-card appearance="outlined">
      <mat-card-content>{{ 'TRAINING.HOME.INTRO' | translate }}</mat-card-content>
    </mat-card>
  `,
})
export class TrainingHomePage {}
