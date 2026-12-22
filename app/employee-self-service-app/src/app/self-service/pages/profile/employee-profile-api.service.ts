import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  EmployeeProfileResponse,
  SaveEmployeeProfileRequest,
  SupportingDocument,
} from './store/employee-profile.models';

@Injectable({ providedIn: 'root' })
export class EmployeeProfileApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = (environment.essApiBaseUrl || 'http://localhost:8082/api').replace(/\/$/, '');
  private readonly profileUrl = `${this.baseUrl}/v1/employees/me/profile`;

  load(): Observable<EmployeeProfileResponse> {
    return this.http.get<EmployeeProfileResponse>(this.profileUrl);
  }

  save(request: SaveEmployeeProfileRequest): Observable<EmployeeProfileResponse> {
    return this.http.put<EmployeeProfileResponse>(this.profileUrl, request);
  }

  uploadDocument(file: File): Observable<SupportingDocument> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<SupportingDocument>(`${this.profileUrl}/document`, form);
  }
}
