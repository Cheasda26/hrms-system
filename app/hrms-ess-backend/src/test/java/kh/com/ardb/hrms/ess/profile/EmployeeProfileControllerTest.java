package kh.com.ardb.hrms.ess.profile;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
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
class EmployeeProfileControllerTest {

    @Autowired
    private WebApplicationContext context;

    @Value("${app.jwt.secret}")
    private String secret;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private String token(String subject) throws Exception {
        return token(subject, "EMPLOYEE");
    }

    private String token(String subject, String role) throws Exception {
        Base64.Encoder enc = Base64.getUrlEncoder().withoutPadding();
        String header = enc.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
        long exp = System.currentTimeMillis() / 1000 + 3600;
        String payload = enc.encodeToString(
                ("{\"sub\":\"" + subject + "\",\"roles\":[\"" + role + "\"],\"exp\":" + exp + "}")
                        .getBytes(StandardCharsets.UTF_8));
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String sig = enc.encodeToString(mac.doFinal((header + "." + payload).getBytes(StandardCharsets.UTF_8)));
        return "Bearer " + header + "." + payload + "." + sig;
    }

    private static final String VALID_BODY = """
            {"maritalStatus":"MARRIED","phoneCountryCode":"+855","phoneNumber":"12 345 678",
             "personalEmail":"nita@example.com","emergencyCountryCode":"+855","emergencyPhone":"98 765 432",
             "currentAddress":"A","permanentAddress":"B","status":"%s",
             "educations":[{"degreeCode":"mba","degreeTitle":"Master","major":"Finance","institution":"RUPP","graduatedMonthYear":"June 2020"}],
             "familyMembers":[{"fullName":"Sok Visal","relationship":"FATHER","dateOfBirth":"1987-07-12","phoneNumber":"+855 12 436 5798"},
                              {"fullName":"Chan Dara","relationship":"SPOUSE","dateOfBirth":"1990-01-01","phoneNumber":"+855 12 000 000"}]}
            """;

    @Test
    @DisplayName("AC-EP-01 / AC-EP-02 GET profile returns seeded profile, education and family for the JWT employee")
    void AC_EP_01_AC_EP_02_shouldReturnSeededProfile() throws Exception {
        // AC-EP-01, AC-EP-02
        mockMvc.perform(get("/v1/employees/me/profile").header(HttpHeaders.AUTHORIZATION, token("emp-0001")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("emp-0001"))
                .andExpect(jsonPath("$.personalEmail").value("Nita123@gmail.com"))
                .andExpect(jsonPath("$.educations", hasSize(1)))
                .andExpect(jsonPath("$.educations[0].degreeCode").value("BBA"))
                .andExpect(jsonPath("$.familyMembers", hasSize(3)));
        mockMvc.perform(get("/v1/employees/me/profile").header(HttpHeaders.AUTHORIZATION, token("hr-0001")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("hr-0001"));
    }

    @Test
    @DisplayName("AC-EP-01 GET profile returns 401 for an invalid bearer token")
    void AC_EP_01_shouldReturn401ForInvalidToken() throws Exception {
        // AC-EP-01
        mockMvc.perform(get("/v1/employees/me/profile").header(HttpHeaders.AUTHORIZATION, "Bearer a.b.c"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("AC-EP-03 PUT profile returns 400 VALIDATION_ERROR for malformed email (HR)")
    void AC_EP_03_shouldRejectInvalidEmail() throws Exception {
        // AC-EP-03
        mockMvc.perform(put("/v1/employees/me/profile")
                        .header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.formatted("DRAFT").replace("nita@example.com", "not-an-email")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("AC-EP-04 POST document accepts a PDF up to 5 MB (HR)")
    void AC_EP_04_shouldAcceptPdf() throws Exception {
        // AC-EP-04
        MockMultipartFile file = new MockMultipartFile("file", "id.pdf", "application/pdf", new byte[1024]);
        mockMvc.perform(multipart("/v1/employees/me/profile/document").file(file)
                        .header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileName").value("id.pdf"))
                .andExpect(jsonPath("$.sizeBytes").value(1024));
    }

    @Test
    @DisplayName("AC-EP-05 POST document returns 400 INVALID_DOCUMENT for unsupported type or size over 5 MB (HR)")
    void AC_EP_05_shouldRejectInvalidDocuments() throws Exception {
        // AC-EP-05
        MockMultipartFile exe = new MockMultipartFile("file", "x.exe", "application/octet-stream", new byte[10]);
        mockMvc.perform(multipart("/v1/employees/me/profile/document").file(exe)
                        .header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DOCUMENT"));
        MockMultipartFile big = new MockMultipartFile("file", "big.png", "image/png", new byte[5 * 1024 * 1024 + 1]);
        mockMvc.perform(multipart("/v1/employees/me/profile/document").file(big)
                        .header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DOCUMENT"));
    }

    @Test
    @DisplayName("AC-EP-07 AC-EP-08 AC-EP-10 AC-EP-11 AC-EP-12 PUT DRAFT replaces education and family lists (HR)")
    void AC_EP_07_08_10_11_12_shouldSaveDraftAndReplaceCollections() throws Exception {
        // AC-EP-07, AC-EP-08, AC-EP-10, AC-EP-11, AC-EP-12
        mockMvc.perform(put("/v1/employees/me/profile")
                        .header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.formatted("DRAFT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.educations", hasSize(1)))
                .andExpect(jsonPath("$.educations[0].degreeCode").value("MBA"))
                .andExpect(jsonPath("$.familyMembers", hasSize(2)))
                .andExpect(jsonPath("$.familyMembers[0].initials").value("SV"));
    }

    @Test
    @DisplayName("AC-EP-13 PUT SUBMITTED persists submitted status (HR)")
    void AC_EP_13_shouldSaveSubmitted() throws Exception {
        // AC-EP-13
        mockMvc.perform(put("/v1/employees/me/profile")
                        .header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.formatted("SUBMITTED")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"));
        mockMvc.perform(get("/v1/employees/me/profile").header(HttpHeaders.AUTHORIZATION, token("hr-0001", "HR")))
                .andExpect(jsonPath("$.status").value("SUBMITTED"));
    }

    @Test
    @DisplayName("AC-EP-16 Authenticated employee can update own profile and upload document, while invalid token returns 401")
    void AC_EP_16_shouldAllowOwnProfileMutationsAndRejectInvalidToken() throws Exception {
        // AC-EP-16
        mockMvc.perform(put("/v1/employees/me/profile")
                        .header(HttpHeaders.AUTHORIZATION, token("emp-0001", "EMPLOYEE"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.formatted("DRAFT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DRAFT"));

        MockMultipartFile file = new MockMultipartFile("file", "id.pdf", "application/pdf", new byte[128]);
        mockMvc.perform(multipart("/v1/employees/me/profile/document").file(file)
                        .header(HttpHeaders.AUTHORIZATION, token("emp-0001", "EMPLOYEE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileName").value("id.pdf"));

        mockMvc.perform(put("/v1/employees/me/profile")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer a.b.c")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.formatted("DRAFT")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(multipart("/v1/employees/me/profile/document").file(file)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer a.b.c"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }
}
