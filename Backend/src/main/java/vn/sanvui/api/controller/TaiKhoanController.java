package vn.sanvui.api.controller;

import java.util.*;
import java.util.regex.Pattern;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.service.NotificationService;
import vn.sanvui.api.security.AuthService;

@RestController
public class TaiKhoanController extends FeatureSupport {
    private static final Pattern EMAIL=Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private final String adminEmail,adminPassword,adminName,seedEmail,seedPassword,seedName;
    private final String appEnvironment;
    private final NotificationService notifications;
    public TaiKhoanController(
            JdbcTemplate db,
            AuthService auth,
            @Value("${ADMIN_EMAIL:admin@sanvui.vn}") String adminEmail,
            @Value("${ADMIN_PASSWORD:Admin123@}") String adminPassword,
            @Value("${ADMIN_NAME:Quản trị viên}") String adminName,
            @Value("${SEED_USER_EMAIL:user1@sanvui.vn}") String seedEmail,
            @Value("${SEED_USER_PASSWORD:User123@}") String seedPassword,
            @Value("${SEED_USER_NAME:User1}") String seedName,
            @Value("${APP_ENV:local}") String appEnvironment,
            NotificationService notifications) {
        super(db, auth);
        this.adminEmail = adminEmail.trim().toLowerCase();
        this.adminPassword = adminPassword;
        this.adminName = adminName;
        this.seedEmail = seedEmail.trim().toLowerCase();
        this.seedPassword = seedPassword;
        this.seedName = seedName;
        this.appEnvironment = appEnvironment;
        this.notifications = notifications;
    }

    @PostConstruct
    void seedAccounts() {
        seedAccount("admin", adminEmail, adminName, "0900000001", adminPassword, "admin");
        seedAccount(seedEmail.substring(0, seedEmail.indexOf('@')), seedEmail, seedName, "0900000002", seedPassword, "customer");
        seedAccount("manager01", "manager@sanvui.vn", "Nhân viên quản lý sân", "0900000003", seedPassword, "manager");
    }

    private void seedAccount(String username, String email, String name, String phone, String password, String role) {
        db.update(
                "INSERT INTO accounts(username,email,name,phone,password_hash,role,status) VALUES(?,?,?,?,?,?, 'ACTIVE') "
                        + "ON DUPLICATE KEY UPDATE username=VALUES(username),name=VALUES(name),phone=VALUES(phone),password_hash=VALUES(password_hash),role=VALUES(role),status='ACTIVE'",
                username, email, name, phone, auth.hash(password), role);
    }

    @PostMapping("/api/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        String name = text(body, "name").trim();
        String username = text(body, "username").trim().toLowerCase();
        String email = text(body, "email").trim().toLowerCase();
        String phone = text(body, "phone").trim();
        String password = text(body, "password");
        if (name.isBlank() || name.length() > 120 || username.isBlank() || username.length() > 60
                || !username.matches("[a-z0-9._-]+") || !EMAIL.matcher(email).matches()
                || phone.length() > 30 || password.length() < 6) {
            throw new IllegalArgumentException("Nhập đủ họ tên, tên đăng nhập, email, số điện thoại hợp lệ và mật khẩu có ít nhất 6 ký tự.");
        }
        try {
            db.update(
                    "INSERT INTO accounts(username,email,name,phone,password_hash,role,status) VALUES(?,?,?,?,?,'customer','ACTIVE')",
                    username,
                    email,
                    name,
                    phone.isBlank() ? null : phone,
                    auth.hash(password));
        } catch (DuplicateKeyException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Email này đã có tài khoản. Hãy đăng nhập."));
        }
        Map<String, Object> account = new LinkedHashMap<>(
                Map.of("username", username, "email", email, "name", name, "role", "customer", "phone", phone));
        return ResponseEntity.status(HttpStatus.CREATED).body(loginPayload(account));
    }

    @PostMapping("/api/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, Object> body) {
        return authenticate(body, false);
    }

    @PostMapping("/api/auth/admin-login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, Object> body) {
        return authenticate(body, true);
    }

    @PostMapping("/api/auth/logout")
    public Map<String, Object> logout() {
        // Token là stateless; client xóa token sau khi gọi endpoint này.
        return Map.of("message", "Đã đăng xuất.");
    }

    @PostMapping("/api/auth/forgot-password")
    public Map<String, Object> forgotPassword(@RequestBody Map<String, Object> body) {
        String email = text(body, "email").trim().toLowerCase();
        if (!EMAIL.matcher(email).matches()) throw new IllegalArgumentException("Email không hợp lệ.");
        Integer count = db.queryForObject("SELECT COUNT(*) FROM accounts WHERE email=?", Integer.class, email);
        if (count == null || count == 0) throw new NoSuchElementException("Không tìm thấy tài khoản với email này.");
        String code = notifications.createPasswordResetCode(email);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "Mã khôi phục đã được đưa vào email của bạn và có hiệu lực trong 15 phút.");
        // Chỉ trả mã cho môi trường local để tiện kiểm thử; production không lộ mã qua API.
        if ("local".equalsIgnoreCase(appEnvironment) || "test".equalsIgnoreCase(appEnvironment)) {
            result.put("demoCode", code);
        }
        return result;
    }

    @PostMapping("/api/auth/reset-password")
    public Map<String, Object> resetPassword(@RequestBody Map<String, Object> body) {
        String email = text(body, "email").trim().toLowerCase();
        String code = text(body, "code").trim();
        String password = text(body, "password");
        if (password.length() < 6) {
            throw new IllegalArgumentException("Mã khôi phục hoặc mật khẩu mới không hợp lệ.");
        }
        if (!notifications.consumePasswordResetCode(email, code)) {
            throw new IllegalArgumentException("Mã khôi phục hoặc mật khẩu mới không hợp lệ.");
        }
        db.update("UPDATE accounts SET password_hash=? WHERE email=?", auth.hash(password), email);
        notifications.invalidatePasswordResetCodes(email);
        return Map.of("message", "Đặt lại mật khẩu thành công.");
    }

    @PatchMapping("/api/auth/password")
    public Map<String, Object> changePassword(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(header);
        String current = text(body, "currentPassword");
        String next = text(body, "newPassword");
        Map<String, Object> row = db.queryForMap("SELECT password_hash FROM accounts WHERE email=?", user.get("email"));
        if (!auth.matches(current, safe(row.get("password_hash"))) || next.length() < 6) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không đúng hoặc mật khẩu mới quá ngắn.");
        }
        db.update("UPDATE accounts SET password_hash=? WHERE email=?", auth.hash(next), user.get("email"));
        notifications.invalidatePasswordResetCodes(String.valueOf(user.get("email")));
        return Map.of("message", "Mật khẩu đã được cập nhật.");
    }

    private ResponseEntity<?> authenticate(Map<String, Object> body, boolean admin) {
        String identity = text(body, "identity").trim().toLowerCase();
        String email = text(body, "email").trim().toLowerCase();
        if (identity.isBlank()) identity = email;
        String password = text(body, "password");
        String roleFilter = admin ? " AND role='admin'" : "";
        List<Map<String, Object>> rows = db.queryForList(
                "SELECT username,email,name,phone,password_hash,role,status FROM accounts WHERE (email=? OR username=?)" + roleFilter,
                identity, identity);
        if (rows.isEmpty()) {
            return ResponseEntity.status(admin ? HttpStatus.NOT_FOUND : HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", admin ? "ACCOUNT_NOT_ADMIN" : "Email hoặc mật khẩu không chính xác."));
        }
        Map<String, Object> account = rows.get(0);
        if (!"ACTIVE".equalsIgnoreCase(safe(account.get("status")))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Tài khoản đã bị khóa."));
        }
        if (!auth.matches(password, safe(account.get("password_hash")))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Email hoặc mật khẩu không chính xác."));
        }
        return ResponseEntity.ok(loginPayload(account));
    }

    @GetMapping("/api/auth/session")
    public Map<String, Object> session(
            @RequestHeader(value = "Authorization", required = false) String header) {
        return Map.of(
                "account", account(requireUser(header)),
                "expiresAt", System.currentTimeMillis() / 1000 + 8 * 60 * 60);
    }

    @PatchMapping("/api/profile")
    public Map<String, Object> updateProfile(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(header);
        String name = text(body, "name").trim();
        String phone = text(body, "phone").trim();
        if (name.isBlank() || name.length() > 120 || phone.length() > 30) {
            throw new IllegalArgumentException("Tên không hợp lệ hoặc số điện thoại quá dài.");
        }
        db.update(
                "UPDATE accounts SET name=?,phone=? WHERE email=?",
                name,
                phone.isBlank() ? null : phone,
                user.get("email"));
        db.update("UPDATE bookings SET customer_name=? WHERE customer_email=?", name, user.get("email"));
        db.update("UPDATE reviews SET author_name=? WHERE account_email=?", name, user.get("email"));
        return Map.of(
                "account",
                Map.of("id", user.get("email"), "email", user.get("email"), "role", user.get("role"), "name", name, "phone", phone));
    }

    @GetMapping("/api/notifications")
    public Map<String, Object> notifications(
            @RequestHeader(value = "Authorization", required = false) String header) {
        Map<String, Object> user = requireUser(header);
        return Map.of("notifications", db.queryForList(
                "SELECT id,type,title,message,is_read,created_at FROM notifications "
                        + "WHERE recipient_email=? ORDER BY created_at DESC LIMIT 100",
                user.get("email")));
    }

    @PatchMapping("/api/notifications/read-all")
    public Map<String, Object> markAllNotificationsRead(
            @RequestHeader(value = "Authorization", required = false) String header) {
        Map<String, Object> user = requireUser(header);
        int updated = db.update("UPDATE notifications SET is_read=1,read_at=NOW() WHERE recipient_email=? AND is_read=0", user.get("email"));
        return Map.of("updated", updated);
    }

    @PatchMapping("/api/notifications/{id}/read")
    public Map<String, Object> markNotificationRead(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id) {
        Map<String, Object> user = requireUser(header);
        if (db.update("UPDATE notifications SET is_read=1,read_at=NOW() WHERE id=? AND recipient_email=?", id, user.get("email")) == 0) {
            throw new NoSuchElementException("Không tìm thấy thông báo.");
        }
        return Map.of("id", id, "isRead", true);
    }
}
