package kh.com.ardb.hrms.host.dashboard;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
class HomeDashboardControllerTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.context).build();
    }

    @Test
    @DisplayName("AC-HS-11 GET /v1/dashboard/home returns news tiles, seeded holidays, leave/mission feed, leader message, and quick links")
    void AC_HS_11_shouldReturnHomeDashboardWidgetsWhenAuthenticated() throws Exception {
        // AC-HS-11
        MvcResult loginResult = mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"sok.dara\",\"password\":\"Password123!\"}"))
                .andExpect(status().isOk())
                .andReturn();

        @SuppressWarnings("unchecked")
        Map<String, Object> loginBody =
                objectMapper.readValue(loginResult.getResponse().getContentAsByteArray(), Map.class);
        String token = (String) loginBody.get("accessToken");

        mockMvc.perform(get("/v1/dashboard/home")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.newsTiles", hasSize(4)))
                .andExpect(jsonPath("$.newsTiles[1].code").value("TRAINING_INFO"))
                .andExpect(jsonPath("$.newsTiles[1].route").value("/training"))
                .andExpect(jsonPath("$.publicHolidays", hasSize(greaterThanOrEqualTo(7))))
                .andExpect(jsonPath("$.publicHolidays[0].nameEn").value("Peace Day"))
                .andExpect(jsonPath("$.leaveAndMissions", hasSize(greaterThanOrEqualTo(5))))
                .andExpect(jsonPath("$.leaveAndMissions[0].employeeName").value("Ms. Sok Sreymom"))
                .andExpect(jsonPath("$.leaderMessage.bankNameEn").value("ARDB Bank"))
                .andExpect(jsonPath("$.quickLinks", hasSize(3)));
    }

    @Test
    @DisplayName("AC-HS-11 GET /v1/dashboard/home returns 401 UNAUTHORIZED when bearer token is missing")
    void AC_HS_11_shouldReturn401WhenBearerTokenIsMissing() throws Exception {
        // AC-HS-11
        mockMvc.perform(get("/v1/dashboard/home"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }
}
