package kh.com.ardb.hrms.host.dashboard;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeaveMissionEntryRepository extends JpaRepository<LeaveMissionEntry, String> {
    List<LeaveMissionEntry> findAllByOrderBySortOrderAsc();
}
