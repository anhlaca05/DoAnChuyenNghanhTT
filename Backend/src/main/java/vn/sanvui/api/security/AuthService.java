package vn.sanvui.api.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final ObjectMapper json = new ObjectMapper();
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final String secret;

    public AuthService(
            @Value("${SESSION_SECRET:replace-with-a-random-secret-at-least-32-characters}") String secret) {
        if (secret.length() < 32) {
            throw new IllegalStateException("SESSION_SECRET phải có ít nhất 32 ký tự.");
        }
        this.secret = secret;
    }

    public String hash(String raw) {
        return encoder.encode(raw);
    }

    public boolean matches(String raw, String hash) {
        return encoder.matches(raw, hash);
    }

    public String issue(String email, String role) {
        try {
            long expiresAt = Instant.now().getEpochSecond() + 8 * 60 * 60;
            String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(
                    json.writeValueAsBytes(Map.of(
                            "sub", email,
                            "role", role,
                            "exp", expiresAt)));
            return payload + "." + sign(payload);
        } catch (Exception ex) {
            throw new IllegalStateException("Không tạo được phiên đăng nhập.", ex);
        }
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> verify(String header) {
        if (header == null || !header.startsWith("Bearer ")) {
            return null;
        }
        String[] parts = header.substring(7).split("\\.");
        if (parts.length != 2
                || !MessageDigest.isEqual(
                        sign(parts[0]).getBytes(StandardCharsets.UTF_8),
                        parts[1].getBytes(StandardCharsets.UTF_8))) {
            return null;
        }
        try {
            Map<String, Object> payload = json.readValue(
                    Base64.getUrlDecoder().decode(parts[0]), Map.class);
            long expiresAt = ((Number) payload.get("exp")).longValue();
            String role = String.valueOf(payload.get("role"));
            if (expiresAt <= Instant.now().getEpochSecond()
                    || !(role.equals("customer") || role.equals("manager") || role.equals("admin"))) {
                return null;
            }
            return payload;
        } catch (Exception ex) {
            return null;
        }
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(
                    mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }
}
