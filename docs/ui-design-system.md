# ARDB HRMS — UI Design System (`HRMSRD` Figma Tokens)

Shared visual design tokens across `hrms-host`, `employee-self-service-app`, and `training-app`. Every feature spec and Angular stylesheet (`styles.scss` CSS custom properties) must use these tokens rather than ad-hoc hex values or magic pixel numbers.

---

## 1. Color Tokens (23 variables)

### Brand & Surfaces
| Figma Group / Name | CSS Custom Property | Value | Notes |
|--------------------|---------------------|-------|-------|
| `Primary-Color / Green` | `--hrms-primary` | `#006837` | ARDB brand green (top header pill, primary buttons, active calendar day, active nav bar) |
| `Primary-Color / Background` | `--hrms-primary-bg-10` | `rgba(0, 104, 55, 0.10)` | `#006837` at `10%` (active sidebar item fill, soft green badges/rows) |
| `Background / Primary-Background / Cool_Gray` | `--hrms-bg-page` | `#F5F7FA` | App canvas background behind white surface cards |
| `Background / Surface-Card / White` | `--hrms-surface-card` | `#FFFFFF` | Main card & sidebar rail surface |
| `Background / Surface-Card / Cool_Gray` | `--hrms-surface-subtle` | `#F5F7FA` | Secondary/nested card fill |

### Text & Borders
| Figma Group / Name | CSS Custom Property | Value |
|--------------------|---------------------|-------|
| `Text / Primary-Text` | `--hrms-text-primary` | `#0F172A` |
| `Text / Secondary-Text` | `--hrms-text-secondary` | `#64748B` |
| `Text / Tertiary-Text` | `--hrms-text-tertiary` | `#94A3B8` |
| `Text / White-Text` | `--hrms-text-on-primary` | `#FFFFFF` |
| `Border / Primary-Border` | `--hrms-border` | `#E2E8F0` |
| `Border / Input-TextField` | `--hrms-border-input-focus` | `#006837` |

### Semantic Status Colors
| Status Group | Foreground Variable & Hex | Background (10%) Variable & Value |
|--------------|---------------------------|-----------------------------------|
| `Status / Success` | `--hrms-status-success`: `#16A34A` | `--hrms-status-success-bg`: `rgba(22, 163, 74, 0.10)` |
| `Status / Warning` | `--hrms-status-warning`: `#D97706` | `--hrms-status-warning-bg`: `rgba(217, 119, 6, 0.10)` |
| `Status / Alert` | `--hrms-status-alert`: `#EA580C` | `--hrms-status-alert-bg`: `rgba(234, 88, 12, 0.10)` |
| `Status / Error` | `--hrms-status-error`: `#DC2626` | `--hrms-status-error-bg`: `rgba(220, 38, 38, 0.10)` |
| `Status / Info_Active` | `--hrms-status-info`: `#2563EB` | `--hrms-status-info-bg`: `rgba(37, 99, 235, 0.10)` |
| `Status / Pending_Inactive` | `--hrms-status-pending`: `#6B7280` | `--hrms-status-pending-bg`: `rgba(107, 114, 128, 0.10)` |

---

## 2. Typography Scale

Font stack: `'Inter', 'Roboto', 'Noto Sans Khmer', sans-serif`.

| Token | CSS Size / Line-Height Variables | Font-Size | Line-Height | Typical Usage |
|-------|----------------------------------|-----------|-------------|---------------|
| `MainTitle` | `--hrms-fs-main-title` / `--hrms-lh-main-title` | `32px` | `40px` | Login / hero headings |
| `Heading` | `--hrms-fs-heading` / `--hrms-lh-heading` | `24px` | `32px` | Top header bar page title ("Home") |
| `SubHeading` | `--hrms-fs-subheading` / `--hrms-lh-subheading` | `20px` | `28px` | Section headings |
| `Title_Card` | `--hrms-fs-title-card` / `--hrms-lh-title-card` | `18px` | `24px` | Card headers ("News (Last Update)", "Leave and Mission", "General Information") |
| `Body` | `--hrms-fs-body` / `--hrms-lh-body` | `16px` | `24px` | Primary body copy & form inputs |
| `Label` | `--hrms-fs-label` / `--hrms-lh-label` | `14px` | `20px` | Form field labels, list titles, buttons |
| `Caption` | `--hrms-fs-caption` / `--hrms-lh-caption` | `12px` | `16px` | Metadata, badges, secondary lines, pagination |

---

## 3. Spacing, Padding & Corner Radius

| Scale Name | Spacing (`--hrms-space-*`) | Padding (`--hrms-pad-*`) | Corner Radius (`--hrms-radius-*`) |
|------------|----------------------------|--------------------------|-----------------------------------|
| `XS` | `4px` | `4px` | `4px` |
| `S` | `8px` | `8px` | `8px` |
| `MD` / `MD1` | `12px` (`MD1`) | `12px` (`MD1`) | `12px` (`MD`) |
| `MD2` | `16px` | `16px` | — |
| `LG` | `24px` | `24px` | `16px` |
| `XL` | `32px` | `32px` | `24px` |
| `2XL` | `48px` | `48px` | `32px` |
| `FullFill` | — | — | `999px` (pills, avatars, language toggle) |

---

## 4. Shell Layout Pattern (`hrms-host`)
- **Left Icon Rail Sidebar:** White (`#FFFFFF`) vertical rail (`~72px` wide) with ARDB crest logo at top and icon navigation items; active route shows a `#006837` left indicator bar and `rgba(0, 104, 55, 0.10)` background highlight.
- **Top Rounded Green Header Bar:** Full-width `#006837` bar (`--hrms-radius-lg` / `16px`–`24px` rounded corners) displaying:
  - Current section title on the left (`White-Text`, `Heading`)
  - Language segmented pill (`ENG` / `KH`) on the right
  - Notification bell & message icon buttons
  - User avatar circle (initials) + username / logout menu trigger.
- **Content Canvas:** `#F5F7FA` background with white (`#FFFFFF`) cards (`1px solid #E2E8F0` or soft elevation, `--hrms-radius-lg` `16px` corners, `--hrms-pad-lg` `24px` internal padding).
