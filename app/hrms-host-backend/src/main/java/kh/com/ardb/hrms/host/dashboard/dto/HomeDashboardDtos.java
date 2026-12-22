package kh.com.ardb.hrms.host.dashboard.dto;

import java.time.LocalDate;
import java.util.List;

public final class HomeDashboardDtos {

    private HomeDashboardDtos() {}

    public record NewsTileDto(String code, String labelKey, String icon, String route) {}

    public record PublicHolidayDto(
            String id,
            String nameEn,
            String nameKm,
            String dateLabelEn,
            String dateLabelKm,
            LocalDate startDate,
            LocalDate endDate) {}

    public record LeaveMissionItemDto(
            String id,
            String employeeName,
            String initials,
            String typeEn,
            String typeKm,
            String startDateLabel,
            String endDateLabel,
            int dayCount,
            String delegation) {}

    public record LeaderMessageDto(
            String bankNameEn,
            String bankNameKm,
            String quoteEn,
            String quoteKm,
            String leaderNameEn,
            String leaderNameKm) {}

    public record QuickLinkDto(String code, String labelKey, String linkTextKey, String url) {}

    public record HomeDashboardResponse(
            List<NewsTileDto> newsTiles,
            List<PublicHolidayDto> publicHolidays,
            List<LeaveMissionItemDto> leaveAndMissions,
            LeaderMessageDto leaderMessage,
            List<QuickLinkDto> quickLinks) {}
}
