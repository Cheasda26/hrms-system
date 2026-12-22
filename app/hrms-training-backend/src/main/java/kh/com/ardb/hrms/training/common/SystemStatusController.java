package kh.com.ardb.hrms.training.common;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/system")
public class SystemStatusController {

    @GetMapping("/status")
    public Map<String, String> status() {
        return Map.of(
                "service", "hrms-training-backend",
                "status", "UP");
    }
}
