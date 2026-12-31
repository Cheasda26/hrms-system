package kh.com.ardb.hrms.ess.employee;

import jakarta.validation.Valid;
import kh.com.ardb.hrms.ess.auth.JwtEmployeeResolver;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeeDetailResponse;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeeFiltersResponse;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.EmployeePageResponse;
import kh.com.ardb.hrms.ess.employee.dto.EmployeeDirectoryDtos.SaveEmployeeJobRequest;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SaveEmployeeProfileRequest;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SupportingDocumentDto;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/v1/employees")
public class EmployeeDirectoryController {

    private final EmployeeDirectoryService directoryService;
    private final JwtEmployeeResolver jwtResolver;

    public EmployeeDirectoryController(
            EmployeeDirectoryService directoryService,
            JwtEmployeeResolver jwtResolver) {
        this.directoryService = directoryService;
        this.jwtResolver = jwtResolver;
    }

    @GetMapping
    public EmployeePageResponse listEmployees(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @RequestParam(name = "search", defaultValue = "") String search,
            @RequestParam(name = "department", defaultValue = "") String department,
            @RequestParam(name = "branch", defaultValue = "") String branch,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.listEmployees(search, department, branch, page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmployeeDetailResponse createEmployee(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @Valid @RequestBody SaveEmployeeJobRequest request) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.createEmployee(request);
    }

    @GetMapping("/filters")
    public EmployeeFiltersResponse getEmployeeFilters(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.getFilters();
    }

    @GetMapping("/{employeeId}")
    public EmployeeDetailResponse getEmployeeDetail(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @PathVariable("employeeId") String employeeId) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.getEmployeeDetail(employeeId);
    }

    @PutMapping("/{employeeId}")
    public EmployeeDetailResponse updateEmployee(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @PathVariable("employeeId") String employeeId,
            @Valid @RequestBody SaveEmployeeJobRequest request) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.updateEmployee(employeeId, request);
    }

    @PutMapping("/{employeeId}/profile")
    public EmployeeDetailResponse upsertEmployeeProfile(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @PathVariable("employeeId") String employeeId,
            @Valid @RequestBody SaveEmployeeProfileRequest request) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.upsertEmployeeProfile(employeeId, request);
    }

    @PostMapping(path = "/{employeeId}/profile/document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public SupportingDocumentDto uploadEmployeeSupportingDocument(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @PathVariable("employeeId") String employeeId,
            @RequestPart("file") MultipartFile file) {
        jwtResolver.requireHrRole(authorization);
        return directoryService.uploadEmployeeDocument(employeeId, file);
    }

    @DeleteMapping("/{employeeId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEmployee(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization,
            @PathVariable("employeeId") String employeeId) {
        jwtResolver.requireHrRole(authorization);
        directoryService.deleteEmployee(employeeId);
    }
}
