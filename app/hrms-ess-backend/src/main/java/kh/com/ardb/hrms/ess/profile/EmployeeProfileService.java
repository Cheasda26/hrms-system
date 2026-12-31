package kh.com.ardb.hrms.ess.profile;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import kh.com.ardb.hrms.ess.common.InvalidDocumentException;
import kh.com.ardb.hrms.ess.common.ResourceNotFoundException;
import kh.com.ardb.hrms.ess.employee.Employee;
import kh.com.ardb.hrms.ess.employee.EmployeeRepository;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.EducationEntryDto;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.EmployeeProfileResponse;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.FamilyMemberEntryDto;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SaveEmployeeProfileRequest;
import kh.com.ardb.hrms.ess.profile.dto.EmployeeProfileDtos.SupportingDocumentDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class EmployeeProfileService {

    public static final long MAX_DOCUMENT_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("application/pdf", "image/jpeg", "image/png");
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "jpg", "jpeg", "png");
    private static final String INVALID_DOC_MESSAGE = "File must be PDF, JPG, or PNG and at most 5 MB";

    private final EmployeeProfileRepository repository;
    private final EmployeeRepository employeeRepository;

    public EmployeeProfileService(
            EmployeeProfileRepository repository,
            EmployeeRepository employeeRepository) {
        this.repository = repository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public EmployeeProfileResponse getProfile(String employeeId) {
        return toResponse(findOrThrow(employeeId));
    }

    @Transactional(readOnly = true)
    public Optional<EmployeeProfileResponse> findProfile(String employeeId) {
        return repository.findById(employeeId).map(this::toResponse);
    }

    @Transactional
    public EmployeeProfileResponse upsertProfile(String employeeId, SaveEmployeeProfileRequest req) {
        EmployeeProfile profile = repository.findById(employeeId)
                .orElseGet(() -> new EmployeeProfile(employeeId));
        return applyAndSave(profile, req);
    }

    @Transactional
    public void deleteProfileIfPresent(String employeeId) {
        if (repository.existsById(employeeId)) {
            repository.deleteById(employeeId);
        }
    }

    @Transactional
    public EmployeeProfileResponse saveProfile(String employeeId, SaveEmployeeProfileRequest req) {
        EmployeeProfile profile = findOrThrow(employeeId);
        return applyAndSave(profile, req);
    }

    private EmployeeProfileResponse applyAndSave(EmployeeProfile profile, SaveEmployeeProfileRequest req) {
        profile.setMaritalStatus(req.maritalStatus());
        profile.setPhoneCountryCode(req.phoneCountryCode());
        profile.setPhoneNumber(req.phoneNumber());
        profile.setPersonalEmail(req.personalEmail());
        profile.setEmergencyCountryCode(req.emergencyCountryCode());
        profile.setEmergencyPhone(req.emergencyPhone());
        profile.setCurrentAddress(req.currentAddress());
        profile.setPermanentAddress(req.permanentAddress());
        profile.setStatus(req.status());

        SupportingDocumentDto doc = req.supportingDocument();
        if (doc != null) {
            validateMetadata(doc.fileName(), doc.contentType(), doc.sizeBytes());
            profile.setDocFileName(doc.fileName());
            profile.setDocContentType(doc.contentType());
            profile.setDocSizeBytes(doc.sizeBytes());
        } else {
            profile.setDocFileName(null);
            profile.setDocContentType(null);
            profile.setDocSizeBytes(null);
        }

        profile.getEducations().clear();
        int eduOrder = 1;
        for (EducationEntryDto e : req.educations()) {
            profile.getEducations().add(new EmployeeEducation(
                    newId("edu"),
                    profile,
                    e.degreeCode().trim().toUpperCase(Locale.ROOT),
                    e.degreeTitle(),
                    e.major(),
                    e.institution(),
                    e.graduatedMonthYear(),
                    eduOrder++));
        }

        profile.getFamilyMembers().clear();
        int famOrder = 1;
        for (FamilyMemberEntryDto f : req.familyMembers()) {
            String initials = (f.initials() == null || f.initials().isBlank())
                    ? computeInitials(f.fullName())
                    : f.initials().trim().toUpperCase(Locale.ROOT);
            profile.getFamilyMembers().add(new EmployeeFamilyMember(
                    newId("fam"),
                    profile,
                    f.fullName(),
                    initials,
                    f.relationship(),
                    f.dateOfBirth(),
                    f.phoneNumber(),
                    famOrder++));
        }

        repository.saveAndFlush(profile);
        return toResponse(profile);
    }

    @Transactional
    public SupportingDocumentDto attachSupportingDocument(String employeeId, MultipartFile file) {
        SupportingDocumentDto doc = validateUpload(file);
        EmployeeProfile profile = findOrThrow(employeeId);
        profile.setDocFileName(doc.fileName());
        profile.setDocContentType(doc.contentType());
        profile.setDocSizeBytes(doc.sizeBytes());
        repository.save(profile);
        return doc;
    }

    @Transactional
    public SupportingDocumentDto attachOrValidateSupportingDocument(String employeeId, MultipartFile file) {
        SupportingDocumentDto doc = validateUpload(file);
        repository.findById(employeeId).ifPresent(profile -> {
            profile.setDocFileName(doc.fileName());
            profile.setDocContentType(doc.contentType());
            profile.setDocSizeBytes(doc.sizeBytes());
            repository.save(profile);
        });
        return doc;
    }

    private SupportingDocumentDto validateUpload(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidDocumentException(INVALID_DOC_MESSAGE);
        }
        String fileName = file.getOriginalFilename() == null ? "document" : file.getOriginalFilename();
        validateMetadata(fileName, file.getContentType(), file.getSize());
        return new SupportingDocumentDto(fileName, file.getContentType(), file.getSize());
    }

    private void validateMetadata(String fileName, String contentType, long sizeBytes) {
        String ext = fileName != null && fileName.contains(".")
                ? fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)
                : "";
        boolean typeOk = contentType != null && ALLOWED_TYPES.contains(contentType.toLowerCase(Locale.ROOT));
        if (!typeOk || !ALLOWED_EXTENSIONS.contains(ext) || sizeBytes <= 0 || sizeBytes > MAX_DOCUMENT_BYTES) {
            throw new InvalidDocumentException(INVALID_DOC_MESSAGE);
        }
    }

    private EmployeeProfile findOrThrow(String employeeId) {
        return repository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for employee " + employeeId));
    }

    private static String newId(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().substring(0, 8);
    }

    static String computeInitials(String fullName) {
        if (fullName == null || fullName.isBlank()) {
            return "";
        }
        return Arrays.stream(fullName.trim().split("\\s+"))
                .limit(3)
                .map(p -> p.substring(0, 1).toUpperCase(Locale.ROOT))
                .collect(Collectors.joining());
    }

    private EmployeeProfileResponse toResponse(EmployeeProfile p) {
        Employee emp = employeeRepository.findById(p.getEmployeeId()).orElse(null);
        SupportingDocumentDto doc = p.getDocFileName() == null
                ? null
                : new SupportingDocumentDto(
                        p.getDocFileName(),
                        p.getDocContentType(),
                        p.getDocSizeBytes() == null ? 0 : p.getDocSizeBytes());
        List<EducationEntryDto> educations = p.getEducations().stream()
                .map(e -> new EducationEntryDto(
                        e.getId(),
                        e.getDegreeCode(),
                        e.getDegreeTitle(),
                        e.getMajor(),
                        e.getInstitution(),
                        e.getGraduatedMonthYear()))
                .toList();
        List<FamilyMemberEntryDto> family = p.getFamilyMembers().stream()
                .map(f -> new FamilyMemberEntryDto(
                        f.getId(),
                        f.getFullName(),
                        f.getInitials(),
                        f.getRelationship(),
                        f.getDateOfBirth(),
                        f.getPhoneNumber()))
                .toList();
        return new EmployeeProfileResponse(
                p.getEmployeeId(),
                emp != null ? emp.getEmployeeCode() : null,
                emp != null ? emp.getFullName() : null,
                emp != null ? emp.getPosition() : null,
                emp != null ? emp.getDepartment() : null,
                emp != null ? emp.getBranch() : null,
                emp != null ? emp.getWorkEmail() : null,
                emp != null ? emp.getJoinDate() : null,
                p.getMaritalStatus(),
                p.getPhoneCountryCode(),
                p.getPhoneNumber(),
                p.getPersonalEmail(),
                p.getEmergencyCountryCode(),
                p.getEmergencyPhone(),
                p.getCurrentAddress(),
                p.getPermanentAddress(),
                doc,
                p.getStatus(),
                educations,
                family);
    }
}
