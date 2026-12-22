package kh.com.ardb.hrms.ess.profile;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "employee_educations")
public class EmployeeEducation {

    @Id
    @Column(name = "id", length = 50, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private EmployeeProfile profile;

    @Column(name = "degree_code", length = 10, nullable = false)
    private String degreeCode;

    @Column(name = "degree_title", length = 120, nullable = false)
    private String degreeTitle;

    @Column(name = "major", length = 150, nullable = false)
    private String major;

    @Column(name = "institution", length = 200, nullable = false)
    private String institution;

    @Column(name = "graduated_month_year", length = 40, nullable = false)
    private String graduatedMonthYear;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected EmployeeEducation() {}

    public EmployeeEducation(
            String id,
            EmployeeProfile profile,
            String degreeCode,
            String degreeTitle,
            String major,
            String institution,
            String graduatedMonthYear,
            int sortOrder) {
        this.id = id;
        this.profile = profile;
        this.degreeCode = degreeCode;
        this.degreeTitle = degreeTitle;
        this.major = major;
        this.institution = institution;
        this.graduatedMonthYear = graduatedMonthYear;
        this.sortOrder = sortOrder;
    }

    public String getId() {
        return id;
    }

    public String getDegreeCode() {
        return degreeCode;
    }

    public String getDegreeTitle() {
        return degreeTitle;
    }

    public String getMajor() {
        return major;
    }

    public String getInstitution() {
        return institution;
    }

    public String getGraduatedMonthYear() {
        return graduatedMonthYear;
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
