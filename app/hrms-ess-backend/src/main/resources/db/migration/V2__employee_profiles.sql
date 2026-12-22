-- V2: Employee Profile, Education History, and Family Members (Feature EP)

CREATE TABLE employee_profiles (
    employee_id VARCHAR(50) PRIMARY KEY,
    marital_status VARCHAR(20) NOT NULL,
    phone_country_code VARCHAR(10) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    personal_email VARCHAR(150) NOT NULL,
    emergency_country_code VARCHAR(10) NOT NULL,
    emergency_phone VARCHAR(30) NOT NULL,
    current_address VARCHAR(500) NOT NULL,
    permanent_address VARCHAR(500) NOT NULL,
    doc_file_name VARCHAR(255),
    doc_content_type VARCHAR(100),
    doc_size_bytes BIGINT,
    status VARCHAR(20) NOT NULL
);

CREATE TABLE employee_educations (
    id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL REFERENCES employee_profiles(employee_id) ON DELETE CASCADE,
    degree_code VARCHAR(10) NOT NULL,
    degree_title VARCHAR(120) NOT NULL,
    major VARCHAR(150) NOT NULL,
    institution VARCHAR(200) NOT NULL,
    graduated_month_year VARCHAR(40) NOT NULL,
    sort_order INT NOT NULL
);

CREATE TABLE employee_family_members (
    id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL REFERENCES employee_profiles(employee_id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    initials VARCHAR(10) NOT NULL,
    relationship VARCHAR(20) NOT NULL,
    date_of_birth DATE NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    sort_order INT NOT NULL
);

-- Seeded demo employee profiles matching the Figma screen and seeded host accounts
INSERT INTO employee_profiles (
    employee_id, marital_status, phone_country_code, phone_number, personal_email,
    emergency_country_code, emergency_phone, current_address, permanent_address,
    doc_file_name, doc_content_type, doc_size_bytes, status
) VALUES
    (
        'emp-0001', 'SINGLE', '+855', '12 345 678', 'Nita123@gmail.com',
        '+855', '12 345 678',
        '123 Street 63, Sangkat Boeung Keng Kang 1, Khan Boeung Keng Kang, Phnom Penh, Cambodia',
        '48 Street 240, Sangkat Chaktomuk, Khan Daun Penh, Phnom Penh, Cambodia',
        NULL, NULL, NULL, 'DRAFT'
    ),
    (
        'hr-0001', 'MARRIED', '+855', '17 889 900', 'chan.bopha@ardb.com.kh',
        '+855', '12 998 877',
        '25 Norodom Blvd, Sangkat Wat Phnom, Khan Daun Penh, Phnom Penh, Cambodia',
        '25 Norodom Blvd, Sangkat Wat Phnom, Khan Daun Penh, Phnom Penh, Cambodia',
        NULL, NULL, NULL, 'SUBMITTED'
    );

INSERT INTO employee_educations (
    id, employee_id, degree_code, degree_title, major, institution, graduated_month_year, sort_order
) VALUES
    ('edu-0001', 'emp-0001', 'BBA', 'Bachelor''s Degree', 'Business Administration', 'ABC National University', 'May 2018', 1),
    ('edu-0002', 'hr-0001', 'MBA', 'Master''s Degree', 'Human Resource Management', 'Royal University of Law and Economics', 'July 2019', 1);

INSERT INTO employee_family_members (
    id, employee_id, full_name, initials, relationship, date_of_birth, phone_number, sort_order
) VALUES
    ('fam-0001', 'emp-0001', 'Sok Visal', 'SV', 'FATHER', '1987-07-12', '+855 12 436 5798', 1),
    ('fam-0002', 'emp-0001', 'Chan Sreyneang', 'CS', 'MOTHER', '1988-11-18', '+855 21 346 5789', 2),
    ('fam-0003', 'emp-0001', 'Sokchan Ahliza', 'SCA', 'SIBLING', '1997-09-08', '+855 11 223 344', 3),
    ('fam-0004', 'hr-0001', 'Chan Dara', 'CD', 'SPOUSE', '1989-04-15', '+855 17 556 677', 1);
