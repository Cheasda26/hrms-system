package kh.com.ardb.hrms.ess.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Collection;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import kh.com.ardb.hrms.ess.common.ForbiddenException;
import kh.com.ardb.hrms.ess.common.UnauthorizedException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
public class JwtEmployeeResolver {

    private static final String HMAC_SHA256 = "HmacSHA256";
    private static final String BEARER_PREFIX = "Bearer ";

    private final byte[] secretBytes;
    private final String devFallbackEmployeeId;
    private final ObjectMapper objectMapper;

    public JwtEmployeeResolver(
            @Value("${app.jwt.secret:ardb-hrms-dev-hs256-signing-secret-key-2026-min-32-bytes}") String secret,
            @Value("${app.auth.dev-fallback-employee-id:emp-0001}") String devFallbackEmployeeId,
            ObjectMapper objectMapper) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.devFallbackEmployeeId = devFallbackEmployeeId == null ? "" : devFallbackEmployeeId.trim();
        this.objectMapper = objectMapper;
    }

    public String resolveEmployeeId(String authorizationHeader) {
        if (authorizationHeader == null || authorizationHeader.isBlank()) {
            if (!devFallbackEmployeeId.isEmpty()) {
                return devFallbackEmployeeId;
            }
            throw unauthorized();
        }
        if (!authorizationHeader.startsWith(BEARER_PREFIX)) {
            throw unauthorized();
        }
        Map<String, Object> payload = verifyAndDecodePayload(authorizationHeader);
        return (String) payload.get("sub");
    }

    /**
     * Strict HR-only token check for Employee Directory endpoints (AC-EL-20, AC-EL-21).
     * Never uses devFallbackEmployeeId in any Spring profile.
     */
    public String requireHrRole(String authorizationHeader) {
        if (authorizationHeader == null || authorizationHeader.isBlank()
                || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            throw unauthorized();
        }
        Map<String, Object> payload = verifyAndDecodePayload(authorizationHeader);
        Object rolesObj = payload.get("roles");
        boolean isHr = rolesObj instanceof Collection<?> roles
                && roles.stream().anyMatch(r -> "HR".equals(r));
        if (!isHr) {
            throw new ForbiddenException("FORBIDDEN", "HR role is required");
        }
        return (String) payload.get("sub");
    }

    private Map<String, Object> verifyAndDecodePayload(String authorizationHeader) {
        String token = authorizationHeader.substring(BEARER_PREFIX.length()).trim();
        String[] parts = token.split("\\.");
        if (parts.length != 3 || parts[0].isEmpty() || parts[1].isEmpty() || parts[2].isEmpty()) {
            throw unauthorized();
        }

        try {
            Base64.Decoder decoder = Base64.getUrlDecoder();
            byte[] headerBytes = decoder.decode(parts[0]);
            byte[] payloadBytes = decoder.decode(parts[1]);
            byte[] providedSig = decoder.decode(parts[2]);

            @SuppressWarnings("unchecked")
            Map<String, Object> header = objectMapper.readValue(headerBytes, Map.class);
            if (!"HS256".equals(header.get("alg"))) {
                throw unauthorized();
            }

            Mac mac = Mac.getInstance(HMAC_SHA256);
            mac.init(new SecretKeySpec(secretBytes, HMAC_SHA256));
            byte[] expectedSig = mac.doFinal((parts[0] + "." + parts[1]).getBytes(StandardCharsets.UTF_8));
            if (!MessageDigest.isEqual(expectedSig, providedSig)) {
                throw unauthorized();
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> payload = objectMapper.readValue(payloadBytes, Map.class);
            Object subObj = payload.get("sub");
            Object expObj = payload.get("exp");
            if (!(subObj instanceof String sub) || sub.isBlank() || !(expObj instanceof Number expNum)) {
                throw unauthorized();
            }
            if (expNum.longValue() <= Instant.now().getEpochSecond()) {
                throw unauthorized();
            }
            return payload;
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw unauthorized();
        }
    }

    private static UnauthorizedException unauthorized() {
        return new UnauthorizedException("UNAUTHORIZED", "Valid bearer token is required");
    }
}
