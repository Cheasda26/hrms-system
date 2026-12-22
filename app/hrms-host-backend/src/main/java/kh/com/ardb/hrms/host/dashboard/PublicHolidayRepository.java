package kh.com.ardb.hrms.host.dashboard;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PublicHolidayRepository extends JpaRepository<PublicHoliday, String> {
    List<PublicHoliday> findAllByOrderByStartDateAsc();
}
