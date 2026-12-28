package kh.com.ardb.hrms.ess.employee;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @Column(name = "employee_id", length = 50, nullable = false)
    private String employeeId;

    @Column(name = "employee_code", length = 20, nullable = false, unique = true)
    private String employeeCode;

    @Column(name = "full_name", length = 150, nullable = false)
    private String fullName;

    @Column(name = "position", length = 100, nullable = false)
    private String position;

    @Column(name = "department", length = 100, nullable = false)
    private String department;

    @Column(name = "branch", length = 100, nullable = false)
    private String branch;

    @Column(name = "work_email", length = 150, nullable = false, unique = true)
    private String workEmail;

    @Column(name = "join_date", nullable = false)
    private LocalDate joinDate;

    protected Employee() {}

    public Employee(
            String employeeId,
            String employeeCode,
            String fullName,
            String position,
            String department,
            String branch,
            String workEmail,
            LocalDate joinDate) {
        this.employeeId = employeeId;
        this.employeeCode = employeeCode;
        this.fullName = fullName;
        this.position = position;
        this.department = department;
        this.branch = branch;
        this.workEmail = workEmail;
        this.joinDate = joinDate;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public String getEmployeeCode() {
        return employeeCode;
    }

    public void setEmployeeCode(String employeeCode) {
        this.employeeCode = employeeCode;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPosition() {
        return position;
    }

    public void setPosition(String position) {
        this.position = position;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getBranch() {
        return branch;
    }

    public void setBranch(String branch) {
        this.branch = branch;
    }

    public String getWorkEmail() {
        return workEmail;
    }

    public void setWorkEmail(String workEmail) {
        this.workEmail = workEmail;
    }

    public LocalDate getJoinDate() {
        return joinDate;
    }

    public void setJoinDate(LocalDate joinDate) {
        this.joinDate = joinDate;
    }
}
