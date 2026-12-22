-- V2: Authentication accounts and Home Dashboard widgets (Home Screen feature HS)

CREATE TABLE user_accounts (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    roles VARCHAR(255) NOT NULL,
    permissions VARCHAR(500) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Seeded demo accounts (password for both: Password123!)
INSERT INTO user_accounts (id, username, password_hash, full_name, roles, permissions, active) VALUES
    ('emp-0001', 'sok.dara', '$2a$10$IkIpIvneQj1QjCdJ64puH.dR06Vkhc6a3JGz29g7uIicQWEE8bbPa', 'Sok Dara', 'EMPLOYEE', 'ESS_VIEW,TRAINING_VIEW', TRUE),
    ('hr-0001', 'chan.bopha', '$2a$10$IkIpIvneQj1QjCdJ64puH.dR06Vkhc6a3JGz29g7uIicQWEE8bbPa', 'Chan Bopha', 'HR', 'ESS_VIEW,ESS_APPROVE,TRAINING_VIEW,TRAINING_APPROVE', TRUE);

CREATE TABLE public_holidays (
    id VARCHAR(50) PRIMARY KEY,
    name_en VARCHAR(200) NOT NULL,
    name_km VARCHAR(200) NOT NULL,
    date_label_en VARCHAR(150) NOT NULL,
    date_label_km VARCHAR(150) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL
);

INSERT INTO public_holidays (id, name_en, name_km, date_label_en, date_label_km, start_date, end_date) VALUES
    ('hol-01', 'Peace Day', 'ទិវាសន្តិភាពនៅកម្ពុជា', 'Tuesday, December 29, 2026', 'ថ្ងៃអង្គារ ទី២៩ ខែធ្នូ ឆ្នាំ២០២៦', '2026-12-29', '2026-12-29'),
    ('hol-02', 'International New Year''s Day', 'ទិវាចូលឆ្នាំសកល', 'Friday, January 1, 2027', 'ថ្ងៃសុក្រ ទី០១ ខែមករា ឆ្នាំ២០២៧', '2027-01-01', '2027-01-01'),
    ('hol-03', 'Victory over Genocide Day', 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍', 'Thursday, January 7, 2027', 'ថ្ងៃព្រហស្បតិ៍ ទី០៧ ខែមករា ឆ្នាំ២០២៧', '2027-01-07', '2027-01-07'),
    ('hol-04', 'International Women''s Day', 'ទិវានារីអន្តរជាតិ', 'Monday, March 8, 2027', 'ថ្ងៃចន្ទ ទី០៨ ខែមីនា ឆ្នាំ២០២៧', '2027-03-08', '2027-03-08'),
    ('hol-05', 'Khmer New Year', 'ពិធីបុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ', 'Wednesday - Friday, April 14 - 16, 2027', 'ថ្ងៃពុធ - សុក្រ ទី១៤ - ១៦ ខែមេសា ឆ្នាំ២០២៧', '2027-04-14', '2027-04-16'),
    ('hol-06', 'International Labour Day', 'ទិវាពលកម្មអន្តរជាតិ', 'Saturday, May 1, 2027', 'ថ្ងៃសៅរ៍ ទី០១ ខែឧសភា ឆ្នាំ២០២៧', '2027-05-01', '2027-05-01'),
    ('hol-07', 'Visak Bochea Day', 'ពិធីបុណ្យវិសាខបូជា', 'Thursday, May 20, 2027', 'ថ្ងៃព្រហស្បតិ៍ ទី២០ ខែឧសភា ឆ្នាំ២០២៧', '2027-05-20', '2027-05-20'),
    ('hol-08', 'Royal Ploughing Ceremony', 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', 'Monday, May 24, 2027', 'ថ្ងៃចន្ទ ទី២៤ ខែឧសភា ឆ្នាំ២០២៧', '2027-05-24', '2027-05-24');

CREATE TABLE dashboard_leave_missions (
    id VARCHAR(50) PRIMARY KEY,
    employee_name VARCHAR(150) NOT NULL,
    initials VARCHAR(10) NOT NULL,
    type_en VARCHAR(100) NOT NULL,
    type_km VARCHAR(150) NOT NULL,
    start_date_label VARCHAR(50) NOT NULL,
    end_date_label VARCHAR(50) NOT NULL,
    day_count INT NOT NULL,
    delegation VARCHAR(150) NOT NULL,
    sort_order INT NOT NULL
);

INSERT INTO dashboard_leave_missions (
    id, employee_name, initials, type_en, type_km, start_date_label, end_date_label, day_count, delegation, sort_order
) VALUES
    ('lm-01', 'Ms. Sok Sreymom', 'SS', 'Annual Leave', 'ច្បាប់ឈប់សម្រាកប្រចាំឆ្នាំ', '15-May-2026', '15-May-2026', 1, 'Mrs. Chan Sophea', 1),
    ('lm-02', 'Mr. Dara Vann', 'DV', 'Official Mission', 'បេសកកម្មផ្លូវការ', '16-May-2026', '18-May-2026', 3, 'Mr. Kosal Meas', 2),
    ('lm-03', 'Ms. Sreyneang Kim', 'SK', 'Sick Leave', 'ច្បាប់ឈប់សម្រាកព្យាបាលជំងឺ', '18-May-2026', '19-May-2026', 2, 'Ms. Bopha Chan', 3),
    ('lm-04', 'Mr. Vicheka Lim', 'VL', 'Training Mission', 'បេសកកម្មបណ្តុះបណ្តាល', '20-May-2026', '22-May-2026', 3, 'Mr. Narith Chhim', 4),
    ('lm-05', 'Mr. Rithy Sam', 'RS', 'Annual Leave', 'ច្បាប់ឈប់សម្រាកប្រចាំឆ្នាំ', '25-May-2026', '26-May-2026', 2, 'Mrs. Kunthea Ouk', 5),
    ('lm-06', 'Ms. Chantrea Heng', 'CH', 'Special Leave', 'ច្បាប់ឈប់សម្រាកពិសេស', '28-May-2026', '28-May-2026', 1, 'Mr. Piseth Phan', 6);
