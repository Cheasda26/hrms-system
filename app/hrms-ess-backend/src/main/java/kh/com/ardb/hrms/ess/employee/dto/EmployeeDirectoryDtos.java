package kh.com.ardb.hrms.ess.employee.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.EmployeeProfileResponse;

public final class EmployeeDirectoryDtos {

    private EmployeeDirectoryDtos() {}

    public record SaveEmployeeJobRequest(
            @NotBlank @Size(max = 20) String employeeCode,
            @NotBlank @Size(max = 150) String fullName,
            @NotBlank @Size(max = 100) String position,
            @NotBlank @Size(max = 100) String department,
            @NotBlank @Size(max = 100) String branch,
            @NotBlank @Email @Size(max = 150) String workEmail,
            @NotNull LocalDate joinDate) {}

    public record EmployeeSummaryDto(
            String employeeId,
            String employeeCode,
            String fullName,
            String position,
            String department,
            String branch) {}

    public record EmployeePageResponse(
            List<EmployeeSummaryDto> items,
            int page,
            int size,
            long totalElements,
            int totalPages) {}

    public record EmployeeFiltersResponse(
            List<String> departments,
            List<String> branches) {}

    public record EmployeeDetailResponse(
            String employeeId,
            String employeeCode,
            String fullName,
            String position,
            String department,
            String branch,
            String workEmail,
            LocalDate joinDate,
            EmployeeProfileResponse profile) {}
}
