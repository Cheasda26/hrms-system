package kh.com.ardb.hrms.host.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import kh.com.ardb.hrms.host.common.UnauthorizedException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class JwtService {

    private static final String HMAC_SHA256 = "HmacSHA256";
    private static final String BEARER_PREFIX = "Bearer ";

    private final byte[] secretBytes;
    private final long expirationSeconds;
    private final ObjectMapper objectMapper;

    public JwtService(
            @Value("${app.jwt.secret:ardb-hrms-dev-hs256-signing-secret-key-2026-min-32-bytes}") String secret,
            @Value("${app.jwt.expiration-seconds:28800}") long expirationSeconds,
            ObjectMapper objectMapper) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationSeconds = expirationSeconds;
        this.objectMapper = objectMapper;
    }

    public long getExpirationSeconds() {
        return expirationSeconds;
    }

    public String generateToken(UserAccount account) {
        try {
            long now = Instant.now().getEpochSecond();
            Map<String, Object> header = new LinkedHashMap<>();
            header.put("alg", "HS256");
            header.put("typ", "JWT");

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sub", account.getId());
            payload.put("username", account.getUsername());
            payload.put("fullName", account.getFullName());
            payload.put("roles", account.getRoleList());
            payload.put("permissions", account.getPermissionList());
            payload.put("iat", now);
            payload.put("exp", now + expirationSeconds);

            Base64.Encoder urlEncoder = Base64.getUrlEncoder().withoutPadding();
            String headerB64 = urlEncoder.encodeToString(objectMapper.writeValueAsBytes(header));
            String payloadB64 = urlEncoder.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = headerB64 + "." + payloadB64;
            String signatureB64 = urlEncoder.encodeToString(hmacSha256(signingInput));
            return signingInput + "." + signatureB64;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign JWT token", ex);
        }
    }

    public String validateAndExtractSubject(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            throw unauthorized();
        }
        String token = authorizationHeader.substring(BEARER_PREFIX.length()).trim();
        if (token.isEmpty()) {
            throw unauthorized();
        }

        String[] parts = token.split("\\.");
        if (parts.length != 3 || parts[0].isEmpty() || parts[1].isEmpty() || parts[2].isEmpty()) {
            throw unauthorized();
        }

        try {
            Base64.Decoder urlDecoder = Base64.getUrlDecoder();
            byte[] headerBytes = urlDecoder.decode(parts[0]);
            byte[] payloadBytes = urlDecoder.decode(parts[1]);
            byte[] providedSignature = urlDecoder.decode(parts[2]);

            @SuppressWarnings("unchecked")
            Map<String, Object> header = objectMapper.readValue(headerBytes, Map.class);
            if (!"HS256".equals(header.get("alg"))) {
                throw unauthorized();
            }

            byte[] expectedSignature = hmacSha256(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(expectedSignature, providedSignature)) {
                throw unauthorized();
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> payload = objectMapper.readValue(payloadBytes, Map.class);
            Object subObj = payload.get("sub");
            Object expObj = payload.get("exp");
            if (!(subObj instanceof String sub) || sub.isBlank() || !(expObj instanceof Number expNum)) {
                throw unauthorized();
            }

            long now = Instant.now().getEpochSecond();
            if (expNum.longValue() <= now) {
                throw unauthorized();
            }

            return sub;
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (Exception ex) {
            throw unauthorized();
        }
    }

    public String requireValidToken(String authorizationHeader) {
        return validateAndExtractSubject(authorizationHeader);
    }

    private byte[] hmacSha256(String signingInput) throws Exception {
        Mac mac = Mac.getInstance(HMAC_SHA256);
        mac.init(new SecretKeySpec(secretBytes, HMAC_SHA256));
        return mac.doFinal(signingInput.getBytes(StandardCharsets.UTF_8));
    }

    private static UnauthorizedException unauthorized() {
        return new UnauthorizedException("UNAUTHORIZED", "Valid bearer token is required");
    }
}
