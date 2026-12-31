package kh.com.ardb.hrms.ess.profile.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public final class EmployeeProfileDtos {

    private EmployeeProfileDtos() {}

    public enum MaritalStatus { SINGLE, MARRIED, DIVORCED, WIDOWED }

    public enum ProfileStatus { DRAFT, SUBMITTED }

    public enum FamilyRelationship { FATHER, MOTHER, SIBLING, SPOUSE, CHILD }

    public record SupportingDocumentDto(String fileName, String contentType, long sizeBytes) {}

    public record EducationEntryDto(
            String id,
            @NotBlank @Size(min = 1, max = 6) String degreeCode,
            @NotBlank @Size(max = 120) String degreeTitle,
            @NotBlank @Size(max = 150) String major,
            @NotBlank @Size(max = 200) String institution,
            @NotBlank @Size(max = 40) String graduatedMonthYear) {}

    public record FamilyMemberEntryDto(
            String id,
            @NotBlank @Size(max = 150) String fullName,
            @Size(max = 4) String initials,
            @NotNull FamilyRelationship relationship,
            @NotNull LocalDate dateOfBirth,
            @NotBlank @Size(max = 30) String phoneNumber) {}

    public record SaveEmployeeProfileRequest(
            @NotNull MaritalStatus maritalStatus,
            @NotBlank String phoneCountryCode,
            @NotBlank @Size(min = 6, max = 20) String phoneNumber,
            @NotBlank @Email @Size(max = 150) String personalEmail,
            @NotBlank String emergencyCountryCode,
            @NotBlank @Size(min = 6, max = 20) String emergencyPhone,
            @NotBlank @Size(max = 500) String currentAddress,
            @NotBlank @Size(max = 500) String permanentAddress,
            SupportingDocumentDto supportingDocument,
            @NotNull ProfileStatus status,
            @NotNull List<@Valid EducationEntryDto> educations,
            @NotNull List<@Valid FamilyMemberEntryDto> familyMembers) {}

    public record EmployeeProfileResponse(
            String employeeId,
            String employeeCode,
            String fullName,
            String position,
            String department,
            String branch,
            String workEmail,
            LocalDate joinDate,
            MaritalStatus maritalStatus,
            String phoneCountryCode,
            String phoneNumber,
            String personalEmail,
            String emergencyCountryCode,
            String emergencyPhone,
            String currentAddress,
            String permanentAddress,
            SupportingDocumentDto supportingDocument,
            ProfileStatus status,
            List<EducationEntryDto> educations,
            List<FamilyMemberEntryDto> familyMembers) {}
}
