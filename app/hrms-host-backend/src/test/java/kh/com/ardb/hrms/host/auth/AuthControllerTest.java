package kh.com.ardb.hrms.host.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Base64;
import java.util.Map;
import kh.com.ardb.hrms.host.common.UnauthorizedException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
class AuthControllerTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.context).build();
    }

    @Test
    @DisplayName("AC-HS-01 POST /v1/auth/login authenticates valid credentials and returns HS256 JWT + AuthUser profile")
    void AC_HS_01_shouldAuthenticateValidCredentialsAndReturnJwtAndProfile() throws Exception {
        // AC-HS-01
        MvcResult result = mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"sok.dara\",\"password\":\"Password123!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", notNullValue()))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(28800))
                .andExpect(jsonPath("$.user.id").value("emp-0001"))
                .andExpect(jsonPath("$.user.username").value("sok.dara"))
                .andExpect(jsonPath("$.user.fullName").value("Sok Dara"))
                .andExpect(jsonPath("$.user.roles", containsInAnyOrder("EMPLOYEE")))
                .andExpect(jsonPath("$.user.permissions", containsInAnyOrder("ESS_VIEW", "TRAINING_VIEW")))
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
                .andReturn();

        @SuppressWarnings("unchecked")
        Map<String, Object> body = objectMapper.readValue(result.getResponse().getContentAsByteArray(), Map.class);
        String accessToken = (String) body.get("accessToken");
        assertThat(jwtService.validateAndExtractSubject("Bearer " + accessToken)).isEqualTo("emp-0001");
    }

    @Test
    @DisplayName("AC-HS-02 POST /v1/auth/login returns 401 INVALID_CREDENTIALS for wrong password or unknown user")
    void AC_HS_02_shouldReturn401ForInvalidPasswordOrUnknownUser() throws Exception {
        // AC-HS-02
        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"sok.dara\",\"password\":\"WrongPassword!\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value("Invalid username or password"));

        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"unknown.user\",\"password\":\"Password123!\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value("Invalid username or password"));

        assertThatThrownBy(() -> jwtService.validateAndExtractSubject(null))
                .isInstanceOf(UnauthorizedException.class)
                .extracting("code")
                .isEqualTo("UNAUTHORIZED");

        assertThatThrownBy(() -> jwtService.validateAndExtractSubject("Bearer invalid.jwt.token"))
                .isInstanceOf(UnauthorizedException.class)
                .extracting("code")
                .isEqualTo("UNAUTHORIZED");
    }

    @Test
    @DisplayName("AC-HS-03 POST /v1/auth/login returns 400 VALIDATION_ERROR when username or password is blank")
    void AC_HS_03_shouldReturn400WhenUsernameOrPasswordIsBlank() throws Exception {
        // AC-HS-03
        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"\",\"password\":\"Password123!\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"sok.dara\",\"password\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("AC-HS-04 Flyway seeds EMPLOYEE (sok.dara) and HR (chan.bopha) accounts with 28800-second JWT lifetime")
    void AC_HS_04_shouldSeedEmployeeAndHrAccountsWithEightHourJwtLifetime() throws Exception {
        // AC-HS-04
        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"sok.dara\",\"password\":\"Password123!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.expiresIn").value(28800))
                .andExpect(jsonPath("$.user.roles", containsInAnyOrder("EMPLOYEE")));

        MvcResult hrResult = mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"chan.bopha\",\"password\":\"Password123!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(28800))
                .andExpect(jsonPath("$.user.id").value("hr-0001"))
                .andExpect(jsonPath("$.user.username").value("chan.bopha"))
                .andExpect(jsonPath("$.user.fullName").value("Chan Bopha"))
                .andExpect(jsonPath("$.user.roles", containsInAnyOrder("HR")))
                .andExpect(jsonPath(
                        "$.user.permissions",
                        containsInAnyOrder("ESS_VIEW", "ESS_APPROVE", "TRAINING_VIEW", "TRAINING_APPROVE")))
                .andReturn();

        @SuppressWarnings("unchecked")
        Map<String, Object> hrBody = objectMapper.readValue(hrResult.getResponse().getContentAsByteArray(), Map.class);
        String hrToken = (String) hrBody.get("accessToken");
        assertThat(jwtService.validateAndExtractSubject("Bearer " + hrToken)).isEqualTo("hr-0001");

        String[] parts = hrToken.split("\\.");
        assertThat(parts).hasSize(3);
        @SuppressWarnings("unchecked")
        Map<String, Object> claims = objectMapper.readValue(Base64.getUrlDecoder().decode(parts[1]), Map.class);
        long iat = ((Number) claims.get("iat")).longValue();
        long exp = ((Number) claims.get("exp")).longValue();
        assertThat(exp - iat).isEqualTo(28800L);
    }
}
