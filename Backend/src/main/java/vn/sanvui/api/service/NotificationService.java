package vn.sanvui.api.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import vn.sanvui.api.security.AuthService;

/**
 * Ghi nhận thông báo trong hệ thống và xếp email vào outbox.
 *
 * Khi MAIL_ENABLED=true và cấu hình SMTP đầy đủ, email được gửi ngay. Khi
 * chạy local, email vẫn được lưu trong email_outbox để kiểm tra mà không cần
 * phụ thuộc vào SMTP thật.
 */
@Service
public class NotificationService {
    private final JdbcTemplate db;
    private final AuthService auth;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final boolean mailEnabled;
    private final String mailFrom;

    public NotificationService(
            JdbcTemplate db,
            AuthService auth,
            ObjectProvider<JavaMailSender> mailSender,
            @Value("${app.mail.enabled:false}") boolean mailEnabled,
            @Value("${app.mail.from:noreply@sanvui.vn}") String mailFrom) {
        this.db = db;
        this.auth = auth;
        this.mailSender = mailSender;
        this.mailEnabled = mailEnabled;
        this.mailFrom = mailFrom;
    }

    public void notifyAccount(String email, String type, String title, String message) {
        if (email == null || email.isBlank()) return;
        String notificationId = id("NT");
        db.update(
                "INSERT INTO notifications(id,recipient_email,type,title,message) VALUES(?,?,?,?,?)",
                notificationId, email, type, title, message);
        queueEmail(email, title, message);
    }

    public void notifyBookingStatus(Map<String, Object> booking, String status) {
        String email = value(booking.get("customer_email"));
        String bookingId = value(booking.get("id"));
        String court = value(booking.get("court_name"));
        String title = "Cập nhật đơn đặt sân " + bookingId;
        String message = "Đơn tại " + court + " đã chuyển sang trạng thái: " + status + ".";
        notifyAccount(email, "BOOKING_STATUS", title, message);
    }

    public String createPasswordResetCode(String email) {
        String code = String.format("%06d", ThreadLocalRandom.current().nextInt(1_000_000));
        String tokenId = id("PR");
        db.update("UPDATE password_reset_tokens SET used_at=NOW() WHERE email=? AND used_at IS NULL", email);
        db.update(
                "INSERT INTO password_reset_tokens(id,email,code_hash,expires_at) VALUES(?,?,?,?)",
                tokenId, email, auth.hash(code), LocalDateTime.now().plusMinutes(15));
        queueEmail(
                email,
                "Mã khôi phục mật khẩu Sân Vui",
                "Mã khôi phục của bạn là " + code + ". Mã có hiệu lực trong 15 phút.");
        return code;
    }

    public boolean consumePasswordResetCode(String email, String code) {
        var rows = db.queryForList(
                "SELECT id,code_hash FROM password_reset_tokens "
                        + "WHERE email=? AND used_at IS NULL AND expires_at>NOW() "
                        + "ORDER BY created_at DESC LIMIT 1",
                email);
        if (rows.isEmpty() || !auth.matches(code, value(rows.get(0).get("code_hash")))) return false;
        db.update("UPDATE password_reset_tokens SET used_at=NOW() WHERE id=?", rows.get(0).get("id"));
        return true;
    }

    public void invalidatePasswordResetCodes(String email) {
        db.update("UPDATE password_reset_tokens SET used_at=NOW() WHERE email=? AND used_at IS NULL", email);
    }

    private void queueEmail(String recipient, String subject, String body) {
        String id = id("EM");
        db.update(
                "INSERT INTO email_outbox(id,recipient_email,subject,body,status) VALUES(?,?,?,?, 'QUEUED')",
                id, recipient, subject, body);
        if (!mailEnabled) return;
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) return;
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(mailFrom);
            mail.setTo(recipient);
            mail.setSubject(subject);
            mail.setText(body);
            sender.send(mail);
            db.update("UPDATE email_outbox SET status='SENT',sent_at=NOW() WHERE id=?", id);
        } catch (RuntimeException ex) {
            db.update("UPDATE email_outbox SET status='FAILED',attempts=attempts+1,last_error=? WHERE id=?", ex.getMessage(), id);
        }
    }

    private String id(String prefix) {
        return prefix + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
    }

    private String value(Object value) {
        return value == null ? "" : String.valueOf(value);
    }
}
