import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { Employee, MOCK_EMPLOYEE } from '../mock/employee.mock';

/** Current-employee data source. Mock today; switches to hrms-ess-backend later. */
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  getCurrentEmployee(): Observable<Employee> {
    return of(MOCK_EMPLOYEE);
  }
}
