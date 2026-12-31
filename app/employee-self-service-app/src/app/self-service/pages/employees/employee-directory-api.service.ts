import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  SaveEmployeeProfileRequest,
  SupportingDocument,
} from '../profile/store/employee-profile.models';
import {
  EmployeeDetail,
  EmployeeFiltersResponse,
  EmployeeListQuery,
  EmployeePageResponse,
  SaveEmployeeJobRequest,
} from './store/employee-directory.models';

@Injectable({ providedIn: 'root' })
export class EmployeeDirectoryApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = (environment.essApiBaseUrl || 'http://localhost:8082/api').replace(
    /\/$/,
    '',
  );
  private readonly employeesUrl = `${this.baseUrl}/v1/employees`;

  listEmployees(query: EmployeeListQuery): Observable<EmployeePageResponse> {
    let params = new HttpParams()
      .set('page', String(query.page))
      .set('size', String(query.size));
    if (query.search.trim()) {
      params = params.set('search', query.search.trim());
    }
    if (query.department.trim()) {
      params = params.set('department', query.department.trim());
    }
    if (query.branch.trim()) {
      params = params.set('branch', query.branch.trim());
    }
    return this.http.get<EmployeePageResponse>(this.employeesUrl, { params });
  }

  getFilters(): Observable<EmployeeFiltersResponse> {
    return this.http.get<EmployeeFiltersResponse>(`${this.employeesUrl}/filters`);
  }

  getEmployeeDetail(employeeId: string): Observable<EmployeeDetail> {
    return this.http.get<EmployeeDetail>(
      `${this.employeesUrl}/${encodeURIComponent(employeeId)}`,
    );
  }

  createEmployee(request: SaveEmployeeJobRequest): Observable<EmployeeDetail> {
    return this.http.post<EmployeeDetail>(this.employeesUrl, request);
  }

  updateEmployee(employeeId: string, request: SaveEmployeeJobRequest): Observable<EmployeeDetail> {
    return this.http.put<EmployeeDetail>(
      `${this.employeesUrl}/${encodeURIComponent(employeeId)}`,
      request,
    );
  }

  upsertEmployeeProfile(
    employeeId: string,
    request: SaveEmployeeProfileRequest,
  ): Observable<EmployeeDetail> {
    return this.http.put<EmployeeDetail>(
      `${this.employeesUrl}/${encodeURIComponent(employeeId)}/profile`,
      request,
    );
  }

  uploadEmployeeDocument(employeeId: string, file: File): Observable<SupportingDocument> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<SupportingDocument>(
      `${this.employeesUrl}/${encodeURIComponent(employeeId)}/profile/document`,
      form,
    );
  }

  deleteEmployee(employeeId: string): Observable<void> {
    return this.http.delete<void>(`${this.employeesUrl}/${encodeURIComponent(employeeId)}`);
  }
}
