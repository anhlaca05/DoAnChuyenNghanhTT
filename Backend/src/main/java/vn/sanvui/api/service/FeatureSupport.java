package vn.sanvui.api.service;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.server.ResponseStatusException;
import vn.sanvui.api.security.AuthService;

/** Hạ tầng dùng chung cho các controller của API. */
public abstract class FeatureSupport {
    protected final JdbcTemplate db;
    protected final AuthService auth;

    protected FeatureSupport(JdbcTemplate db, AuthService auth) {
        this.db = db;
        this.auth = auth;
    }

    protected String text(Map<String, Object> body, String key) {
        Object value = body.get(key);
        return value == null ? "" : String.valueOf(value);
    }

    protected String safe(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    protected Map<String, Object> requireUser(String header) {
        Map<String, Object> payload = auth.verify(header);
        if (payload == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.");
        }
        List<Map<String, Object>> rows = db.queryForList(
                "SELECT id,username,email,name,phone,role,status FROM accounts WHERE email=? AND role=? AND status='ACTIVE'",
                payload.get("sub"),
                payload.get("role"));
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không còn hợp lệ.");
        }
        return rows.get(0);
    }

    protected int currentDepositRate() {
        List<Map<String, Object>> rows = db.queryForList(
                "SELECT setting_value FROM system_settings WHERE setting_key='deposit_rate'");
        if (rows.isEmpty()) {
            return 30;
        }
        try {
            int rate = Integer.parseInt(safe(rows.get(0).get("setting_value")));
            return Math.max(1, Math.min(100, rate));
        } catch (NumberFormatException ex) {
            return 30;
        }
    }

    /**
     * Lấy giá đang hiệu lực theo sân, loại ngày và khung giờ. Giá trong
     * courts.price chỉ là giá dự phòng cho dữ liệu sân cũ chưa có bảng giá.
     */
    protected int resolvePrice(String courtId, LocalDate day, String time) {
        String dayType = day.getDayOfWeek() == DayOfWeek.SATURDAY || day.getDayOfWeek() == DayOfWeek.SUNDAY
                ? "WEEKEND" : "WEEKDAY";
        List<Map<String, Object>> prices = db.queryForList(
                "SELECT p.price FROM pricing p JOIN time_slots ts ON ts.id=p.time_slot_id "
                        + "WHERE p.court_id=? AND p.status='ACTIVE' AND p.effective_from<=? "
                        + "AND p.day_type IN (?, 'ALL') AND ts.start_time<=? AND ts.end_time>? "
                        + "ORDER BY CASE WHEN p.day_type=? THEN 0 ELSE 1 END, p.effective_from DESC LIMIT 1",
                courtId, day, dayType, LocalTime.parse(time), LocalTime.parse(time), dayType);
        if (!prices.isEmpty()) return ((Number) prices.get(0).get("price")).intValue();
        Number fallback = db.queryForObject("SELECT price FROM courts WHERE id=?", Number.class, courtId);
        return fallback == null ? 0 : fallback.intValue();
    }

    protected void requireAdmin(String header) {
        if (!"admin".equals(requireUser(header).get("role"))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chức năng này chỉ dành cho quản trị viên.");
        }
    }

    protected Map<String, Object> requireAnyRole(String header, String... allowedRoles) {
        Map<String, Object> user = requireUser(header);
        String currentRole = safe(user.get("role"));
        if (!java.util.Arrays.asList(allowedRoles).contains(currentRole)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thực hiện thao tác này.");
        }
        return user;
    }

    protected Map<String, Object> account(Map<String, Object> value) {
        return Map.of(
                "id", value.get("email"),
                "username", safe(value.get("username")),
                "email", value.get("email"),
                "name", value.get("name"),
                "phone", safe(value.get("phone")),
                "role", value.get("role"),
                "status", safe(value.get("status")));
    }

    protected Map<String, Object> loginPayload(Map<String, Object> value) {
        String email = safe(value.get("email"));
        String role = safe(value.get("role"));
        return Map.of(
                "account", account(value),
                "token", auth.issue(email, role),
                "expiresAt", System.currentTimeMillis() / 1000 + 8 * 60 * 60);
    }

    protected void notifyBookingStatus(NotificationService notifications, Map<String, Object> booking) {
        if (notifications != null) {
            notifications.notifyBookingStatus(booking, safe(booking.get("status")));
        }
    }

    protected List<Map<String, Object>> courts() {
        return db.queryForList(
                        "SELECT id,name,category,address,area,rating,review_count,price,unit,slots,badge,initials,status,image_url "
                                + "FROM courts ORDER BY id")
                .stream()
                .map(row -> {
                    Map<String, Object> result = new LinkedHashMap<>(row);
                    result.put("reviews", row.get("review_count"));
                    result.remove("review_count");
                    result.put("imageUrl", safe(row.get("image_url")));
                    result.remove("image_url");
                    String rawSlots = safe(row.get("slots"));
                    result.put(
                            "slots",
                            Arrays.stream(rawSlots.replace("[", "")
                                            .replace("]", "")
                                            .replace("\"", "")
                                            .split(","))
                                    .map(String::trim)
                                    .filter(value -> !value.isBlank())
                                    .toList());
                    return result;
                })
                .toList();
    }

    protected List<Map<String, Object>> reviews() {
        return db.queryForList(
                "SELECT id,booking_id bookingId,author_name author,account_email authorId,court_name courtName,rating,comment,reply_text reply,"
                        + "DATE_FORMAT(created_at,'%d/%m/%Y') date FROM reviews ORDER BY created_at DESC");
    }

    protected Map<String, Object> booking(Map<String, Object> row) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", row.get("id"));
        result.put("courtId", row.get("court_id"));
        result.put("courtName", row.get("court_name"));
        result.put("address", row.get("address"));
        result.put("date", row.get("booking_date"));
        result.put("time", row.get("time_slot"));
        result.put("price", row.get("price"));
        result.put("total", row.get("price"));
        result.put("deposit", row.get("deposit_amount"));
        result.put("status", row.get("status"));
        result.put("payment", row.get("payment"));
        result.put("customerId", row.get("customer_email"));
        result.put("customer", row.get("customer_name"));
        result.put("createdAt", row.get("created_at"));
        return result;
    }
}
