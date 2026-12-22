export interface NewsTileDto {
  code: string;
  labelKey: string;
  icon: string;
  route: string;
}

export interface PublicHolidayDto {
  id: string;
  nameEn: string;
  nameKm: string;
  dateLabelEn: string;
  dateLabelKm: string;
  startDate: string;
  endDate: string;
}

export interface LeaveMissionItemDto {
  id: string;
  employeeName: string;
  initials: string;
  typeEn: string;
  typeKm: string;
  startDateLabel: string;
  endDateLabel: string;
  dayCount: number;
  delegation: string;
}

export interface LeaderMessageDto {
  bankNameEn: string;
  bankNameKm: string;
  quoteEn: string;
  quoteKm: string;
  leaderNameEn: string;
  leaderNameKm: string;
}

export interface QuickLinkDto {
  code: string;
  labelKey: string;
  linkTextKey: string;
  url: string;
}

export interface HomeDashboardResponse {
  newsTiles: NewsTileDto[];
  publicHolidays: PublicHolidayDto[];
  leaveAndMissions: LeaveMissionItemDto[];
  leaderMessage: LeaderMessageDto;
  quickLinks: QuickLinkDto[];
}

export interface CalendarCell {
  day: number;
  inCurrentMonth: boolean;
  isHighlighted: boolean;
}

export interface HomeDashboardState {
  data: HomeDashboardResponse | null;
  loading: boolean;
  errorKey: string | null;
  holidaysPage: number;
  leaveMissionsPage: number;
  calendarYear: number;
  calendarMonth: number;
}
