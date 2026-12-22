import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { HomeDashboardResponse } from './store/home-dashboard.models';

@Injectable({ providedIn: 'root' })
export class HomeDashboardApiService {
  private readonly http = inject(HttpClient);

  getHomeDashboard(): Observable<HomeDashboardResponse> {
    return this.http.get<HomeDashboardResponse>(`${environment.apiBaseUrl}/v1/dashboard/home`);
  }
}
