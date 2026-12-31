package kh.com.ardb.hrms.ess.employee;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItems;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@Transactional
class EmployeeDirectoryControllerTest {

    @Autowired
    private WebApplicationContext context;

    @Value("${app.jwt.secret}")
    private String secret;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private String tokenWithRole(String subject, String role, long ttlSeconds) throws Exception {
        Base64.Encoder enc = Base64.getUrlEncoder().withoutPadding();
        String header = enc.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
        long exp = System.currentTimeMillis() / 1000 + ttlSeconds;
        String rolesJson = role == null ? "[]" : "[\"" + role + "\"]";
        String payload = enc.encodeToString(
                ("{\"sub\":\"" + subject + "\",\"roles\":" + rolesJson + ",\"exp\":" + exp + "}")
                        .getBytes(StandardCharsets.UTF_8));
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String sig = enc.encodeToString(mac.doFinal((header + "." + payload).getBytes(StandardCharsets.UTF_8)));
        return "Bearer " + header + "." + payload + "." + sig;
    }

    private String hrToken() throws Exception {
        return tokenWithRole("hr-0001", "HR", 3600);
    }

    private String employeeToken() throws Exception {
        return tokenWithRole("emp-0001", "EMPLOYEE", 3600);
    }

    @Test
    @DisplayName("AC-EL-01 / AC-EL-02 GET /v1/employees returns 10 rows sorted by employeeCode ascending with total count")
    void AC_EL_01_AC_EL_02_shouldReturnFirstPageSortedByEmployeeCodeAscending() throws Exception {
        // AC-EL-01, AC-EL-02
        mockMvc.perform(get("/v1/employees").header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(10))
                .andExpect(jsonPath("$.totalElements").value(16))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.items", hasSize(10)))
                .andExpect(jsonPath("$.items[0].employeeCode").value("ARDB-0001"))
                .andExpect(jsonPath("$.items[0].fullName").value("Sok Dara"))
                .andExpect(jsonPath("$.items[0].position").value("Loan Officer"))
                .andExpect(jsonPath("$.items[0].department").value("Credit"))
                .andExpect(jsonPath("$.items[0].branch").value("Phnom Penh Head Office"))
                .andExpect(jsonPath("$.items[1].employeeCode").value("ARDB-0002"));
    }

    @Test
    @DisplayName("AC-EL-03 GET /v1/employees supports page index, page sizes 10/25/50, and rejects out-of-range sizes with 400")
    void AC_EL_03_shouldPaginateAndValidatePageSizeBounds() throws Exception {
        // AC-EL-03
        mockMvc.perform(get("/v1/employees")
                        .param("page", "1")
                        .param("size", "10")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.items", hasSize(6)))
                .andExpect(jsonPath("$.items[0].employeeCode").value("ARDB-0011"));

        mockMvc.perform(get("/v1/employees")
                        .param("page", "0")
                        .param("size", "25")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(16)));

        mockMvc.perform(get("/v1/employees")
                        .param("size", "51")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));

        mockMvc.perform(get("/v1/employees")
                        .param("size", "0")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));

        mockMvc.perform(get("/v1/employees")
                        .param("page", "-1")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    @DisplayName("AC-EL-05 / AC-EL-07 / AC-EL-08 GET /v1/employees filters by case-insensitive search, department, and branch")
    void AC_EL_05_AC_EL_07_AC_EL_08_shouldSearchAndFilterCombined() throws Exception {
        // AC-EL-07: case-insensitive search by name or code
        mockMvc.perform(get("/v1/employees")
                        .param("search", "sOk daRa")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].employeeId").value("emp-0001"));

        mockMvc.perform(get("/v1/employees")
                        .param("search", "ardb-0003")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].employeeId").value("emp-0003"));

        // AC-EL-08: combined department + branch + search
        mockMvc.perform(get("/v1/employees")
                        .param("department", "Credit")
                        .param("branch", "Battambang Branch")
                        .param("search", "vannak")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].employeeCode").value("ARDB-0003"));

        // AC-EL-05: empty result when no employee matches
        mockMvc.perform(get("/v1/employees")
                        .param("search", "nonexistent-person-xyz")
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0))
                .andExpect(jsonPath("$.items", hasSize(0)));
    }

    @Test
    @DisplayName("AC-EL-11 GET /v1/employees/filters returns distinct sorted departments and branches")
    void AC_EL_11_shouldReturnDistinctDepartmentsAndBranches() throws Exception {
        // AC-EL-11
        mockMvc.perform(get("/v1/employees/filters").header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departments", hasSize(greaterThanOrEqualTo(3))))
                .andExpect(jsonPath("$.departments", hasItems("Credit", "Finance", "Human Resources")))
                .andExpect(jsonPath("$.branches", hasSize(greaterThanOrEqualTo(2))))
                .andExpect(jsonPath("$.branches", hasItems("Phnom Penh Head Office", "Battambang Branch")));
    }

    @Test
    @DisplayName("AC-EL-13 / AC-EL-14 / AC-EL-15 GET /v1/employees/{employeeId} returns job details, profile, status, and supporting doc metadata")
    void AC_EL_13_AC_EL_14_AC_EL_15_shouldReturnJobAndProfileDetails() throws Exception {
        // AC-EL-13, AC-EL-14, AC-EL-15
        mockMvc.perform(get("/v1/employees/emp-0001").header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("emp-0001"))
                .andExpect(jsonPath("$.employeeCode").value("ARDB-0001"))
                .andExpect(jsonPath("$.fullName").value("Sok Dara"))
                .andExpect(jsonPath("$.position").value("Loan Officer"))
                .andExpect(jsonPath("$.department").value("Credit"))
                .andExpect(jsonPath("$.branch").value("Phnom Penh Head Office"))
                .andExpect(jsonPath("$.workEmail").value("sok.dara@ardb.com.kh"))
                .andExpect(jsonPath("$.joinDate").value("2021-03-15"))
                .andExpect(jsonPath("$.profile.status").value("DRAFT"))
                .andExpect(jsonPath("$.profile.personalEmail").value("Nita123@gmail.com"))
                .andExpect(jsonPath("$.profile.educations", hasSize(1)))
                .andExpect(jsonPath("$.profile.familyMembers", hasSize(3)));

        mockMvc.perform(get("/v1/employees/emp-0003").header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.profile.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.profile.supportingDocument.fileName").value("national-id-vannak.pdf"))
                .andExpect(jsonPath("$.profile.supportingDocument.sizeBytes").value(245760));
    }

    @Test
    @DisplayName("AC-EL-16 / AC-EL-17 GET /v1/employees/{employeeId} returns profile:null when unprofiled and 404 when employee does not exist")
    void AC_EL_16_AC_EL_17_shouldReturnNullProfileOr404WhenMissing() throws Exception {
        // AC-EL-16
        mockMvc.perform(get("/v1/employees/emp-0004").header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("emp-0004"))
                .andExpect(jsonPath("$.fullName").value("Keo Sreyneang"))
                .andExpect(jsonPath("$.profile").value(nullValue()));

        // AC-EL-17
        mockMvc.perform(get("/v1/employees/emp-9999").header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    @DisplayName("AC-EL-20 / AC-EL-21 EL endpoints return 401 without valid token (no dev fallback) and 403 for non-HR role")
    void AC_EL_20_AC_EL_21_shouldEnforceAuthenticationAndHrRole() throws Exception {
        // AC-EL-20: missing token -> 401 (no dev fallback)
        mockMvc.perform(get("/v1/employees")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/v1/employees/filters")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/v1/employees/emp-0001")).andExpect(status().isUnauthorized());

        // AC-EL-20: expired token -> 401
        String expiredHrToken = tokenWithRole("hr-0001", "HR", -60);
        mockMvc.perform(get("/v1/employees").header(HttpHeaders.AUTHORIZATION, expiredHrToken))
                .andExpect(status().isUnauthorized());

        // AC-EL-21: valid EMPLOYEE token without HR role -> 403 FORBIDDEN
        String empTok = employeeToken();
        mockMvc.perform(get("/v1/employees").header(HttpHeaders.AUTHORIZATION, empTok))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
        mockMvc.perform(get("/v1/employees/filters").header(HttpHeaders.AUTHORIZATION, empTok))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
        mockMvc.perform(get("/v1/employees/emp-0001").header(HttpHeaders.AUTHORIZATION, empTok))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // Regression check: /v1/employees/me/profile dev fallback remains unchanged
        mockMvc.perform(get("/v1/employees/me/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("emp-0001"));
    }

    @Test
    @DisplayName("AC-EL-24 / AC-EL-25 / AC-EL-26 / AC-EL-27 HR can create, update job info, upsert profile, and delete employees")
    void AC_EL_24_25_26_27_shouldCreateUpdateUpsertProfileAndDeleteEmployee() throws Exception {
        // AC-EL-24: POST /v1/employees creates new employee
        String createJson = """
                {"employeeCode":"ardb-0099","fullName":"Chea Sopheak","position":"Credit Officer",
                 "department":"Credit","branch":"Phnom Penh Head Office",
                 "workEmail":"chea.sopheak@ardb.com.kh","joinDate":"2024-01-15"}
                """;
        String createdBody = mockMvc.perform(post("/v1/employees")
                        .header(HttpHeaders.AUTHORIZATION, hrToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.employeeCode").value("ARDB-0099"))
                .andExpect(jsonPath("$.fullName").value("Chea Sopheak"))
                .andExpect(jsonPath("$.profile").value(nullValue()))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String newId = createdBody.replaceAll(".*\"employeeId\":\"([^\"]+)\".*", "$1");

        // Duplicate code rejected with 400
        mockMvc.perform(post("/v1/employees")
                        .header(HttpHeaders.AUTHORIZATION, hrToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJson))
                .andExpect(status().isBadRequest());

        // AC-EL-25: PUT /v1/employees/{employeeId} updates job info
        String updateJson = """
                {"employeeCode":"ARDB-0099","fullName":"Chea Sopheak Updated","position":"Senior Credit Officer",
                 "department":"Risk Management","branch":"Siem Reap Branch",
                 "workEmail":"chea.sopheak@ardb.com.kh","joinDate":"2024-02-01"}
                """;
        mockMvc.perform(put("/v1/employees/" + newId)
                        .header(HttpHeaders.AUTHORIZATION, hrToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Chea Sopheak Updated"))
                .andExpect(jsonPath("$.department").value("Risk Management"))
                .andExpect(jsonPath("$.branch").value("Siem Reap Branch"));

        // AC-EL-27: PUT /v1/employees/{employeeId}/profile creates/updates profile for unprofiled employee
        String profileJson = """
                {"maritalStatus":"SINGLE","phoneCountryCode":"+855","phoneNumber":"12 999 888",
                 "personalEmail":"chea.personal@gmail.com","emergencyCountryCode":"+855","emergencyPhone":"16 777 666",
                 "currentAddress":"Phnom Penh","permanentAddress":"Siem Reap","status":"SUBMITTED",
                 "educations":[{"degreeCode":"BBA","degreeTitle":"Bachelor","major":"Finance","institution":"NUM","graduatedMonthYear":"May 2022"}],
                 "familyMembers":[{"fullName":"Chea Dara","relationship":"FATHER","dateOfBirth":"1970-05-10","phoneNumber":"+855 12 111 222"}]}
                """;
        mockMvc.perform(put("/v1/employees/" + newId + "/profile")
                        .header(HttpHeaders.AUTHORIZATION, hrToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(profileJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.profile.personalEmail").value("chea.personal@gmail.com"))
                .andExpect(jsonPath("$.profile.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.profile.educations", hasSize(1)))
                .andExpect(jsonPath("$.profile.familyMembers", hasSize(1)));

        // AC-EL-26: DELETE /v1/employees/{employeeId} removes employee and profile
        mockMvc.perform(delete("/v1/employees/" + newId)
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/v1/employees/" + newId)
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("AC-EL-31 POST /v1/employees/{employeeId}/profile/document validates and attaches supporting document for HR only")
    void AC_EL_31_shouldUploadEmployeeSupportingDocumentForHrOnly() throws Exception {
        // AC-EL-31
        MockMultipartFile validPdf = new MockMultipartFile("file", "contract.pdf", "application/pdf", new byte[512]);
        mockMvc.perform(multipart("/v1/employees/emp-0001/profile/document").file(validPdf)
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileName").value("contract.pdf"))
                .andExpect(jsonPath("$.contentType").value("application/pdf"))
                .andExpect(jsonPath("$.sizeBytes").value(512));

        // Non-HR receives 403
        mockMvc.perform(multipart("/v1/employees/emp-0001/profile/document").file(validPdf)
                        .header(HttpHeaders.AUTHORIZATION, employeeToken()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // Unauthenticated receives 401
        mockMvc.perform(multipart("/v1/employees/emp-0001/profile/document").file(validPdf))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        // Unknown employee receives 404
        mockMvc.perform(multipart("/v1/employees/emp-missing/profile/document").file(validPdf)
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));

        // Unsupported file type receives 400
        MockMultipartFile invalidExe = new MockMultipartFile("file", "bad.exe", "application/octet-stream", new byte[32]);
        mockMvc.perform(multipart("/v1/employees/emp-0001/profile/document").file(invalidExe)
                        .header(HttpHeaders.AUTHORIZATION, hrToken()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DOCUMENT"));
    }
}
