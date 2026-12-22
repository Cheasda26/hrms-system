package kh.com.ardb.hrms.host.dashboard;

import kh.com.ardb.hrms.host.auth.JwtService;
import kh.com.ardb.hrms.host.dashboard.dto.HomeDashboardDtos.HomeDashboardResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/dashboard")
public class HomeDashboardController {

    private final JwtService jwtService;
    private final HomeDashboardService dashboardService;

    public HomeDashboardController(JwtService jwtService, HomeDashboardService dashboardService) {
        this.jwtService = jwtService;
        this.dashboardService = dashboardService;
    }

    @GetMapping("/home")
    public HomeDashboardResponse getHomeDashboard(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader) {
        jwtService.requireValidToken(authorizationHeader);
        return dashboardService.loadHomeDashboard();
    }
}
