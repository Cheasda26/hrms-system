package kh.com.ardb.hrms.ess.employee;

import java.util.List;
import java.util.Locale;
import java.util.UUID;
import kh.com.ardb.hrms.ess.common.ResourceNotFoundException;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeeDetailResponse;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeeFiltersResponse;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeePageResponse;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeeSummaryDto;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.SaveEmployeeJobRequest;
import kh.com.ardb.hrms.ess.profile.EmployeeProfileService;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.EmployeeProfileResponse;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SaveEmployeeProfileRequest;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SupportingDocumentDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class EmployeeDirectoryService {

    public static final int MIN_PAGE_SIZE = 1;
    public static final int MAX_PAGE_SIZE = 50;

    private final EmployeeRepository employeeRepository;
    private final EmployeeProfileService employeeProfileService;

    public EmployeeDirectoryService(
            EmployeeRepository employeeRepository,
            EmployeeProfileService employeeProfileService) {
        this.employeeRepository = employeeRepository;
        this.employeeProfileService = employeeProfileService;
    }

    @Transactional(readOnly = true)
    public EmployeePageResponse listEmployees(
            String search,
            String department,
            String branch,
            int page,
            int size) {
        if (page < 0) {
            throw new IllegalArgumentException("page must be greater than or equal to 0");
        }
        if (size < MIN_PAGE_SIZE || size > MAX_PAGE_SIZE) {
            throw new IllegalArgumentException("size must be between 1 and 50");
        }

        String normalizedSearch = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String normalizedDepartment = department == null ? "" : department.trim();
        String normalizedBranch = branch == null ? "" : branch.trim();

        Page<Employee> result = employeeRepository.searchDirectory(
                normalizedSearch,
                normalizedDepartment,
                normalizedBranch,
                PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "employeeCode")));

        List<EmployeeSummaryDto> items = result.getContent().stream()
                .map(EmployeeDirectoryService::toSummary)
                .toList();

        return new EmployeePageResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public EmployeeFiltersResponse getFilters() {
        return new EmployeeFiltersResponse(
                employeeRepository.findDistinctDepartments(),
                employeeRepository.findDistinctBranches());
    }

    @Transactional(readOnly = true)
    public EmployeeDetailResponse getEmployeeDetail(String employeeId) {
        Employee emp = findOrThrow(employeeId);
        EmployeeProfileResponse profile = employeeProfileService.findProfile(employeeId).orElse(null);
        return toDetail(emp, profile);
    }

    @Transactional
    public EmployeeDetailResponse createEmployee(SaveEmployeeJobRequest req) {
        String code = req.employeeCode().trim().toUpperCase(Locale.ROOT);
        String email = req.workEmail().trim();
        if (employeeRepository.existsByEmployeeCodeIgnoreCase(code)) {
            throw new IllegalArgumentException("Employee code already exists: " + code);
        }
        if (employeeRepository.existsByWorkEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Work email already exists: " + email);
        }
        String employeeId = "emp-" + UUID.randomUUID().toString().substring(0, 8);
        Employee emp = new Employee(
                employeeId,
                code,
                req.fullName().trim(),
                req.position().trim(),
                req.department().trim(),
                req.branch().trim(),
                email,
                req.joinDate());
        employeeRepository.saveAndFlush(emp);
        return toDetail(emp, null);
    }

    @Transactional
    public EmployeeDetailResponse updateEmployee(String employeeId, SaveEmployeeJobRequest req) {
        Employee emp = findOrThrow(employeeId);
        String code = req.employeeCode().trim().toUpperCase(Locale.ROOT);
        String email = req.workEmail().trim();
        if (employeeRepository.existsByEmployeeCodeIgnoreCaseAndEmployeeIdNot(code, employeeId)) {
            throw new IllegalArgumentException("Employee code already exists: " + code);
        }
        if (employeeRepository.existsByWorkEmailIgnoreCaseAndEmployeeIdNot(email, employeeId)) {
            throw new IllegalArgumentException("Work email already exists: " + email);
        }
        emp.setEmployeeCode(code);
        emp.setFullName(req.fullName().trim());
        emp.setPosition(req.position().trim());
        emp.setDepartment(req.department().trim());
        emp.setBranch(req.branch().trim());
        emp.setWorkEmail(email);
        emp.setJoinDate(req.joinDate());
        employeeRepository.saveAndFlush(emp);
        EmployeeProfileResponse profile = employeeProfileService.findProfile(employeeId).orElse(null);
        return toDetail(emp, profile);
    }

    @Transactional
    public EmployeeDetailResponse upsertEmployeeProfile(
            String employeeId,
            SaveEmployeeProfileRequest req) {
        Employee emp = findOrThrow(employeeId);
        EmployeeProfileResponse profile = employeeProfileService.upsertProfile(employeeId, req);
        return toDetail(emp, profile);
    }

    @Transactional
    public SupportingDocumentDto uploadEmployeeDocument(String employeeId, MultipartFile file) {
        findOrThrow(employeeId);
        return employeeProfileService.attachOrValidateSupportingDocument(employeeId, file);
    }

    @Transactional
    public void deleteEmployee(String employeeId) {
        Employee emp = findOrThrow(employeeId);
        employeeProfileService.deleteProfileIfPresent(employeeId);
        employeeRepository.delete(emp);
        employeeRepository.flush();
    }

    private Employee findOrThrow(String employeeId) {
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found for id " + employeeId));
    }

    private static EmployeeDetailResponse toDetail(Employee emp, EmployeeProfileResponse profile) {
        return new EmployeeDetailResponse(
                emp.getEmployeeId(),
                emp.getEmployeeCode(),
                emp.getFullName(),
                emp.getPosition(),
                emp.getDepartment(),
                emp.getBranch(),
                emp.getWorkEmail(),
                emp.getJoinDate(),
                profile);
    }

    private static EmployeeSummaryDto toSummary(Employee e) {
        return new EmployeeSummaryDto(
                e.getEmployeeId(),
                e.getEmployeeCode(),
                e.getFullName(),
                e.getPosition(),
                e.getDepartment(),
                e.getBranch());
    }
}
