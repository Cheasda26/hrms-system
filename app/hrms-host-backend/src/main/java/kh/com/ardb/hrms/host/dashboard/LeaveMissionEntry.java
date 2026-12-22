package kh.com.ardb.hrms.host.dashboard;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "dashboard_leave_missions")
public class LeaveMissionEntry {

    @Id
    @Column(name = "id", length = 50, nullable = false)
    private String id;

    @Column(name = "employee_name", length = 150, nullable = false)
    private String employeeName;

    @Column(name = "initials", length = 10, nullable = false)
    private String initials;

    @Column(name = "type_en", length = 100, nullable = false)
    private String typeEn;

    @Column(name = "type_km", length = 150, nullable = false)
    private String typeKm;

    @Column(name = "start_date_label", length = 50, nullable = false)
    private String startDateLabel;

    @Column(name = "end_date_label", length = 50, nullable = false)
    private String endDateLabel;

    @Column(name = "day_count", nullable = false)
    private int dayCount;

    @Column(name = "delegation", length = 150, nullable = false)
    private String delegation;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected LeaveMissionEntry() {}

    public String getId() {
        return id;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public String getInitials() {
        return initials;
    }

    public String getTypeEn() {
        return typeEn;
    }

    public String getTypeKm() {
        return typeKm;
    }

    public String getStartDateLabel() {
        return startDateLabel;
    }

    public String getEndDateLabel() {
        return endDateLabel;
    }

    public int getDayCount() {
        return dayCount;
    }

    public String getDelegation() {
        return delegation;
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
