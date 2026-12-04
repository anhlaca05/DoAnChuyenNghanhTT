package vn.sanvui.api.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import vn.sanvui.api.security.AuthService;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.service.NotificationService;

@RestController
@RequestMapping("/api/admin")
public class QuanTriTaiKhoanController extends FeatureSupport {
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private final NotificationService notifications;

    public QuanTriTaiKhoanController(JdbcTemplate db, AuthService auth, NotificationService notifications) {
        super(db, auth);
        this.notifications = notifications;
    }

    @GetMapping("/accounts")
    public Map<String, Object> accounts(@RequestHeader(value = "Authorization", required = false) String header) {
        requireAdmin(header);
        return Map.of("accounts", db.queryForList(
                "SELECT id,username,email,name,phone,role,status,created_at FROM accounts ORDER BY created_at DESC"));
    }

    @PostMapping("/accounts")
    public ResponseEntity<?> create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        requireAdmin(header);
        String username = text(body, "username").trim().toLowerCase();
        String email = text(body, "email").trim().toLowerCase();
        String name = text(body, "name").trim();
        String phone = text(body, "phone").trim();
        String role = text(body, "role").trim().toLowerCase();
        String password = text(body, "password");
        if (username.isBlank() || !EMAIL.matcher(email).matches() || name.isBlank()
                || !(role.equals("manager") || role.equals("admin"))
                || password.length() < 6) {
            throw new IllegalArgumentException("Thông tin tài khoản nội bộ không hợp lệ.");
        }
        try {
            db.update("INSERT INTO accounts(username,email,name,phone,password_hash,role,status) VALUES(?,?,?,?,?,?, 'ACTIVE')",
                    username, email, name, phone.isBlank() ? null : phone, auth.hash(password), role);
        } catch (DuplicateKeyException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Tên đăng nhập hoặc email đã tồn tại."));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Đã tạo tài khoản nội bộ."));
    }

    @PatchMapping("/accounts/{email}/status")
    public Map<String, Object> changeStatus(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String email,
            @RequestBody Map<String, Object> body) {
        requireAdmin(header);
        String status = text(body, "status").trim().toUpperCase();
        if (!(status.equals("ACTIVE") || status.equals("LOCKED"))) throw new IllegalArgumentException("Trạng thái tài khoản không hợp lệ.");
        if (db.update("UPDATE accounts SET status=? WHERE email=?", status, email.toLowerCase()) == 0) {
            throw new java.util.NoSuchElementException("Không tìm thấy tài khoản.");
        }
        return Map.of("email", email, "status", status);
    }

    @PatchMapping("/accounts/{email}/role")
    public Map<String, Object> changeRole(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String email,
            @RequestBody Map<String, Object> body) {
        requireAdmin(header);
        String role = text(body, "role").trim().toLowerCase();
        if (!(role.equals("customer") || role.equals("manager") || role.equals("admin"))) {
            throw new IllegalArgumentException("Vai trò không hợp lệ.");
        }
        if (db.update("UPDATE accounts SET role=? WHERE email=?", role, email.toLowerCase()) == 0) {
            throw new java.util.NoSuchElementException("Không tìm thấy tài khoản.");
        }
        return Map.of("email", email, "role", role);
    }

    @PostMapping("/accounts/{email}/reset-password")
    public Map<String, Object> resetPassword(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String email,
            @RequestBody Map<String, Object> body) {
        requireAdmin(header);
        String password = text(body, "password");
        if (password.length() < 6) throw new IllegalArgumentException("Mật khẩu tạm thời phải có ít nhất 6 ký tự.");
        if (db.update("UPDATE accounts SET password_hash=? WHERE email=?", auth.hash(password), email.toLowerCase()) == 0) {
            throw new java.util.NoSuchElementException("Không tìm thấy tài khoản.");
        }
        notifications.invalidatePasswordResetCodes(email.toLowerCase());
        return Map.of("message", "Đã đặt lại mật khẩu tài khoản.");
    }
}

