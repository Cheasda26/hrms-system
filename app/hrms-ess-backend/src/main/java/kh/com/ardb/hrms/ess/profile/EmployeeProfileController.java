package kh.com.ardb.hrms.ess.profile;

import jakarta.validation.Valid;
import kh.com.ardb.hrms.ess.auth.JwtEmployeeResolver;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.EmployeeProfileResponse;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SaveEmployeeProfileRequest;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SupportingDocumentDto;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/v1/employees/me/profile")
public class EmployeeProfileController {

    private final JwtEmployeeResolver employeeResolver;
    private final EmployeeProfileService profileService;

    public EmployeeProfileController(JwtEmployeeResolver employeeResolver, EmployeeProfileService profileService) {
        this.employeeResolver = employeeResolver;
        this.profileService = profileService;
    }

    @GetMapping
    public EmployeeProfileResponse getMyProfile(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        return profileService.getProfile(employeeResolver.resolveEmployeeId(authHeader));
    }

    @PutMapping
    public EmployeeProfileResponse saveMyProfile(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
            @Valid @RequestBody SaveEmployeeProfileRequest request) {
        String employeeId = employeeResolver.resolveEmployeeId(authHeader);
        return profileService.saveProfile(employeeId, request);
    }

    @PostMapping(path = "/document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public SupportingDocumentDto uploadSupportingDocument(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
            @RequestPart("file") MultipartFile file) {
        String employeeId = employeeResolver.resolveEmployeeId(authHeader);
        return profileService.attachSupportingDocument(employeeId, file);
    }
}
