import { createActionGroup, emptyProps, props } from '@ngrx/store';

import {
  EmployeeDetail,
  EmployeeFiltersResponse,
  EmployeePageResponse,
  SaveEmployeeJobRequest,
  SaveEmployeeProfileRequest,
} from './employee-directory.models';

export const EmployeeDirectoryActions = createActionGroup({
  source: 'Employee Directory',
  events: {
    'Enter List': emptyProps(),
    'Load List': emptyProps(),
    'Load List Success': props<{ response: EmployeePageResponse }>(),
    'Load List Failure': props<{ errorKey: string }>(),
    'Load Filters': emptyProps(),
    'Load Filters Success': props<{ response: EmployeeFiltersResponse }>(),
    'Load Filters Failure': emptyProps(),
    'Set Search': props<{ search: string }>(),
    'Set Department': props<{ department: string }>(),
    'Set Branch': props<{ branch: string }>(),
    'Set Page': props<{ page: number; size: number }>(),
    'Clear Filters': emptyProps(),
    'Load Detail': props<{ employeeId: string }>(),
    'Load Detail Success': props<{ detail: EmployeeDetail }>(),
    'Load Detail Not Found': emptyProps(),
    'Load Detail Failure': props<{ errorKey: string }>(),
    'Create Employee': props<{ request: SaveEmployeeJobRequest }>(),
    'Create Employee Success': props<{ detail: EmployeeDetail }>(),
    'Update Employee': props<{ employeeId: string; request: SaveEmployeeJobRequest }>(),
    'Update Employee Success': props<{ detail: EmployeeDetail }>(),
    'Upsert Profile': props<{ employeeId: string; request: SaveEmployeeProfileRequest }>(),
    'Upsert Profile Success': props<{ detail: EmployeeDetail }>(),
    'Delete Employee': props<{ employeeId: string; navigateToDashboard?: boolean }>(),
    'Delete Employee Success': props<{ employeeId: string; navigateToDashboard?: boolean }>(),
    'Mutation Failure': props<{ errorKey: string }>(),
  },
});
