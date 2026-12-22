import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { App } from './app';
import { routes } from './app.routes';
import { TRAINING_ROUTES } from './training/training.routes';

describe('App (training standalone shell)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideTranslateService({ fallbackLang: 'en', lang: 'en' })],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should mount TrainingModule under /training like the host does', () => {
    expect(routes.find((r) => r.path === 'training')?.loadChildren).toBeDefined();
  });

  it('should have a home page at the module root', () => {
    expect(TRAINING_ROUTES.find((r) => r.path === '')?.component).toBeDefined();
  });
});
