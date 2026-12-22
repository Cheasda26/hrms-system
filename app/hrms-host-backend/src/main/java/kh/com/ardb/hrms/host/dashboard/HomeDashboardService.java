package kh.com.ardb.hrms.host.dashboard;

import java.util.List;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.HomeDashboardResponse;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.LeaderMessageDto;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.LeaveMissionItemDto;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.NewsTileDto;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.PublicHolidayDto;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.QuickLinkDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HomeDashboardService {

    private final PublicHolidayRepository publicHolidayRepository;
    private final LeaveMissionEntryRepository leaveMissionRepository;

    public HomeDashboardService(
            PublicHolidayRepository publicHolidayRepository,
            LeaveMissionEntryRepository leaveMissionRepository) {
        this.publicHolidayRepository = publicHolidayRepository;
        this.leaveMissionRepository = leaveMissionRepository;
    }

    @Transactional(readOnly = true)
    public HomeDashboardResponse loadHomeDashboard() {
        List<NewsTileDto> newsTiles = List.of(
                new NewsTileDto("LEGAL_DOCUMENT", "HOME.NEWS.LEGAL_DOCUMENT", "description", "/"),
                new NewsTileDto("TRAINING_INFO", "HOME.NEWS.TRAINING_INFO", "school", "/training"),
                new NewsTileDto("NOTIFICATION", "HOME.NEWS.NOTIFICATION", "notifications_none", "/"),
                new NewsTileDto("VACANCIES", "HOME.NEWS.VACANCIES", "person_search", "/"));

        List<PublicHolidayDto> holidays = publicHolidayRepository.findAllByOrderByStartDateAsc().stream()
                .map(h -> new PublicHolidayDto(
                        h.getId(),
                        h.getNameEn(),
                        h.getNameKm(),
                        h.getDateLabelEn(),
                        h.getDateLabelKm(),
                        h.getStartDate(),
                        h.getEndDate()))
                .toList();

        List<LeaveMissionItemDto> leaveAndMissions = leaveMissionRepository.findAllByOrderBySortOrderAsc().stream()
                .map(e -> new LeaveMissionItemDto(
                        e.getId(),
                        e.getEmployeeName(),
                        e.getInitials(),
                        e.getTypeEn(),
                        e.getTypeKm(),
                        e.getStartDateLabel(),
                        e.getEndDateLabel(),
                        e.getDayCount(),
                        e.getDelegation()))
                .toList();

        LeaderMessageDto leaderMessage = new LeaderMessageDto(
                "ARDB Bank",
                "ធនាគារ ARDB",
                "Together we empower sustainable agriculture and rural development across Cambodia through integrity, innovation, and teamwork.",
                "រួមគ្នាពង្រឹងវិស័យកសិកម្ម និងការអភិវឌ្ឍជនបទប្រកបដោយចីរភាព តាមរយៈសុចរិតភាព នវានុវត្តន៍ និងស្មារតីក្រុម។",
                "H.E. Kao Thach",
                "ឯកឧត្តម កៅ ថាច");

        List<QuickLinkDto> quickLinks = List.of(
                new QuickLinkDto(
                        "WEBSITE",
                        "HOME.LINKS.VISIT_WEBSITE_LABEL",
                        "HOME.LINKS.VISIT_WEBSITE_TEXT",
                        "https://www.ardb.com.kh"),
                new QuickLinkDto(
                        "TV",
                        "HOME.LINKS.TV_LABEL",
                        "HOME.LINKS.TV_TEXT",
                        "https://www.ardb.com.kh"),
                new QuickLinkDto(
                        "APPLICATION",
                        "HOME.LINKS.APPLICATION_LABEL",
                        "HOME.LINKS.APPLICATION_TEXT",
                        "https://www.ardb.com.kh"));

        return new HomeDashboardResponse(newsTiles, holidays, leaveAndMissions, leaderMessage, quickLinks);
    }
}
