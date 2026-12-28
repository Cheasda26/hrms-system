-- V3: Employee Directory for HR Employee List & Detail (Feature EL)

CREATE TABLE employees (
    employee_id VARCHAR(50) PRIMARY KEY,
    employee_code VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    work_email VARCHAR(150) NOT NULL UNIQUE,
    join_date DATE NOT NULL
);

CREATE INDEX idx_employees_code ON employees (employee_code);
CREATE INDEX idx_employees_dept_branch ON employees (department, branch);

-- Seed 16 employees across 5 departments and 3 branches (including emp-0001 and hr-0001)
INSERT INTO employees (
    employee_id, employee_code, full_name, position, department, branch, work_email, join_date
) VALUES
    ('emp-0001', 'ARDB-0001', 'Sok Dara', 'Loan Officer', 'Credit', 'Phnom Penh Head Office', 'sok.dara@ardb.com.kh', '2021-03-15'),
    ('hr-0001', 'ARDB-0002', 'Chan Bopha', 'HR Specialist', 'Human Resources', 'Phnom Penh Head Office', 'chan.bopha@ardb.com.kh', '2019-08-01'),
    ('emp-0003', 'ARDB-0003', 'Meas Vannak', 'Senior Credit Analyst', 'Credit', 'Battambang Branch', 'meas.vannak@ardb.com.kh', '2018-05-10'),
    ('emp-0004', 'ARDB-0004', 'Keo Sreyneang', 'Treasury Officer', 'Finance', 'Phnom Penh Head Office', 'keo.sreyneang@ardb.com.kh', '2020-11-02'),
    ('emp-0005', 'ARDB-0005', 'Lim Vicheka', 'Risk Analyst', 'Risk Management', 'Phnom Penh Head Office', 'lim.vicheka@ardb.com.kh', '2022-01-17'),
    ('emp-0006', 'ARDB-0006', 'Heng Lina', 'Branch Operations Officer', 'Finance', 'Siem Reap Branch', 'heng.lina@ardb.com.kh', '2020-07-06'),
    ('emp-0007', 'ARDB-0007', 'Chheang Narin', 'Software Engineer', 'Information Technology', 'Phnom Penh Head Office', 'chheang.narin@ardb.com.kh', '2023-02-20'),
    ('emp-0008', 'ARDB-0008', 'Khem Sophea', 'Agricultural Credit Officer', 'Credit', 'Siem Reap Branch', 'khem.sophea@ardb.com.kh', '2021-09-13'),
    ('emp-0009', 'ARDB-0009', 'Sam Rithy', 'Compliance Officer', 'Risk Management', 'Battambang Branch', 'sam.rithy@ardb.com.kh', '2019-04-22'),
    ('emp-0010', 'ARDB-0010', 'Ouk Sotheary', 'Accountant', 'Finance', 'Battambang Branch', 'ouk.sotheary@ardb.com.kh', '2022-06-01'),
    ('emp-0011', 'ARDB-0011', 'Phan Piseth', 'Network Administrator', 'Information Technology', 'Phnom Penh Head Office', 'phan.piseth@ardb.com.kh', '2021-01-11'),
    ('emp-0012', 'ARDB-0012', 'Ros Channary', 'Recruitment Officer', 'Human Resources', 'Phnom Penh Head Office', 'ros.channary@ardb.com.kh', '2022-10-03'),
    ('emp-0013', 'ARDB-0013', 'Tep Sovann', 'SME Loan Officer', 'Credit', 'Battambang Branch', 'tep.sovann@ardb.com.kh', '2023-05-15'),
    ('emp-0014', 'ARDB-0014', 'Nhem Rachana', 'Financial Reporting Analyst', 'Finance', 'Phnom Penh Head Office', 'nhem.rachana@ardb.com.kh', '2020-03-09'),
    ('emp-0015', 'ARDB-0015', 'Ly Menghour', 'IT Support Specialist', 'Information Technology', 'Siem Reap Branch', 'ly.menghour@ardb.com.kh', '2023-08-28'),
    ('emp-0016', 'ARDB-0016', 'Yim Kunthea', 'Operational Risk Officer', 'Risk Management', 'Siem Reap Branch', 'yim.kunthea@ardb.com.kh', '2021-12-06');

-- Seed one SUBMITTED profile with supporting document metadata for emp-0003 (AC-EL-15);
-- emp-0004..emp-0016 intentionally have no employee_profiles row (AC-EL-16).
INSERT INTO employee_profiles (
    employee_id, marital_status, phone_country_code, phone_number, personal_email,
    emergency_country_code, emergency_phone, current_address, permanent_address,
    doc_file_name, doc_content_type, doc_size_bytes, status
) VALUES (
    'emp-0003', 'MARRIED', '+855', '12 778 899', 'meas.vannak.personal@gmail.com',
    '+855', '16 334 455',
    'Street 3, Sangkat Svay Por, Battambang, Cambodia',
    'Street 3, Sangkat Svay Por, Battambang, Cambodia',
    'national-id-vannak.pdf', 'application/pdf', 245760, 'SUBMITTED'
);

INSERT INTO employee_educations (
    id, employee_id, degree_code, degree_title, major, institution, graduated_month_year, sort_order
) VALUES (
    'edu-0003', 'emp-0003', 'MBA', 'Master''s Degree', 'Banking and Finance', 'National University of Management', 'June 2017', 1
);

INSERT INTO employee_family_members (
    id, employee_id, full_name, initials, relationship, date_of_birth, phone_number, sort_order
) VALUES (
    'fam-0005', 'emp-0003', 'Meas Sopheap', 'MS', 'SPOUSE', '1990-02-14', '+855 12 667 788', 1
);
