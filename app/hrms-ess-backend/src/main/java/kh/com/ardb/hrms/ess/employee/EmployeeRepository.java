package kh.com.ardb.hrms.ess.employee;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, String> {

    @Query("""
            SELECT e FROM Employee e
            WHERE (:searchLower = ''
                   OR LOWER(e.fullName) LIKE CONCAT('%', :searchLower, '%')
                   OR LOWER(e.employeeCode) LIKE CONCAT('%', :searchLower, '%'))
              AND (:department = '' OR e.department = :department)
              AND (:branch = '' OR e.branch = :branch)
            """)
    Page<Employee> searchDirectory(
            @Param("searchLower") String searchLower,
            @Param("department") String department,
            @Param("branch") String branch,
            Pageable pageable);

    @Query("SELECT DISTINCT e.department FROM Employee e ORDER BY e.department ASC")
    List<String> findDistinctDepartments();

    @Query("SELECT DISTINCT e.branch FROM Employee e ORDER BY e.branch ASC")
    List<String> findDistinctBranches();

    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);

    boolean existsByWorkEmailIgnoreCase(String workEmail);

    boolean existsByEmployeeCodeIgnoreCaseAndEmployeeIdNot(String employeeCode, String employeeId);

    boolean existsByWorkEmailIgnoreCaseAndEmployeeIdNot(String workEmail, String employeeId);
}
