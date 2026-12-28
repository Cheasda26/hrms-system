package kh.com.ardb.hrms.ess.profile;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.MaritalStatus;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.ProfileStatus;

@Entity
@Table(name = "employee_profiles")
public class EmployeeProfile {

    @Id
    @Column(name = "employee_id", length = 50, nullable = false)
    private String employeeId;

    @Enumerated(EnumType.STRING)
    @Column(name = "marital_status", length = 20, nullable = false)
    private MaritalStatus maritalStatus;

    @Column(name = "phone_country_code", length = 10, nullable = false)
    private String phoneCountryCode;

    @Column(name = "phone_number", length = 30, nullable = false)
    private String phoneNumber;

    @Column(name = "personal_email", length = 150, nullable = false)
    private String personalEmail;

    @Column(name = "emergency_country_code", length = 10, nullable = false)
    private String emergencyCountryCode;

    @Column(name = "emergency_phone", length = 30, nullable = false)
    private String emergencyPhone;

    @Column(name = "current_address", length = 500, nullable = false)
    private String currentAddress;

    @Column(name = "permanent_address", length = 500, nullable = false)
    private String permanentAddress;

    @Column(name = "doc_file_name", length = 255)
    private String docFileName;

    @Column(name = "doc_content_type", length = 100)
    private String docContentType;

    @Column(name = "doc_size_bytes")
    private Long docSizeBytes;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20, nullable = false)
    private ProfileStatus status;

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<EmployeeEducation> educations = new ArrayList<>();

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<EmployeeFamilyMember> familyMembers = new ArrayList<>();

    protected EmployeeProfile() {}

    public EmployeeProfile(String employeeId) {
        this.employeeId = employeeId;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public MaritalStatus getMaritalStatus() {
        return maritalStatus;
    }

    public void setMaritalStatus(MaritalStatus maritalStatus) {
        this.maritalStatus = maritalStatus;
    }

    public String getPhoneCountryCode() {
        return phoneCountryCode;
    }

    public void setPhoneCountryCode(String phoneCountryCode) {
        this.phoneCountryCode = phoneCountryCode;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getPersonalEmail() {
        return personalEmail;
    }

    public void setPersonalEmail(String personalEmail) {
        this.personalEmail = personalEmail;
    }

    public String getEmergencyCountryCode() {
        return emergencyCountryCode;
    }

    public void setEmergencyCountryCode(String emergencyCountryCode) {
        this.emergencyCountryCode = emergencyCountryCode;
    }

    public String getEmergencyPhone() {
        return emergencyPhone;
    }

    public void setEmergencyPhone(String emergencyPhone) {
        this.emergencyPhone = emergencyPhone;
    }

    public String getCurrentAddress() {
        return currentAddress;
    }

    public void setCurrentAddress(String currentAddress) {
        this.currentAddress = currentAddress;
    }

    public String getPermanentAddress() {
        return permanentAddress;
    }

    public void setPermanentAddress(String permanentAddress) {
        this.permanentAddress = permanentAddress;
    }

    public String getDocFileName() {
        return docFileName;
    }

    public void setDocFileName(String docFileName) {
        this.docFileName = docFileName;
    }

    public String getDocContentType() {
        return docContentType;
    }

    public void setDocContentType(String docContentType) {
        this.docContentType = docContentType;
    }

    public Long getDocSizeBytes() {
        return docSizeBytes;
    }

    public void setDocSizeBytes(Long docSizeBytes) {
        this.docSizeBytes = docSizeBytes;
    }

    public ProfileStatus getStatus() {
        return status;
    }

    public void setStatus(ProfileStatus status) {
        this.status = status;
    }

    public List<EmployeeEducation> getEducations() {
        return educations;
    }

    public List<EmployeeFamilyMember> getFamilyMembers() {
        return familyMembers;
    }
}
