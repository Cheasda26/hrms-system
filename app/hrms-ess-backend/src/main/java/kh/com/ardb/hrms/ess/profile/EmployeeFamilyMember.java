package kh.com.ardb.hrms.ess.profile;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.FamilyRelationship;

@Entity
@Table(name = "employee_family_members")
public class EmployeeFamilyMember {

    @Id
    @Column(name = "id", length = 50, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private EmployeeProfile profile;

    @Column(name = "full_name", length = 150, nullable = false)
    private String fullName;

    @Column(name = "initials", length = 10, nullable = false)
    private String initials;

    @Enumerated(EnumType.STRING)
    @Column(name = "relationship", length = 20, nullable = false)
    private FamilyRelationship relationship;

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Column(name = "phone_number", length = 30, nullable = false)
    private String phoneNumber;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected EmployeeFamilyMember() {}

    public EmployeeFamilyMember(
            String id,
            EmployeeProfile profile,
            String fullName,
            String initials,
            FamilyRelationship relationship,
            LocalDate dateOfBirth,
            String phoneNumber,
            int sortOrder) {
        this.id = id;
        this.profile = profile;
        this.fullName = fullName;
        this.initials = initials;
        this.relationship = relationship;
        this.dateOfBirth = dateOfBirth;
        this.phoneNumber = phoneNumber;
        this.sortOrder = sortOrder;
    }

    public String getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getInitials() {
        return initials;
    }

    public FamilyRelationship getRelationship() {
        return relationship;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
