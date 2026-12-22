export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  position: string;
  department: string;
  branch: string;
  email: string;
  joinDate: string; // ISO date
}

/**
 * Mock data used until hrms-ess-backend endpoints exist.
 * Replace via the approved OpenAPI contract for each feature - do not extend ad hoc.
 */
export const MOCK_EMPLOYEE: Employee = {
  id: 'emp-0001',
  employeeCode: 'ARDB-0001',
  fullName: 'Sok Dara',
  position: 'Loan Officer',
  department: 'Credit',
  branch: 'Phnom Penh Head Office',
  email: 'sok.dara@ardb.com.kh',
  joinDate: '2021-03-15',
};
