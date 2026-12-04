package vn.sanvui.api.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;
import vn.sanvui.api.security.AuthService;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.service.NotificationService;

@RestController
@RequestMapping("/api/bookings")
public class ThanhToanController extends FeatureSupport {
    private final NotificationService notifications;

    public ThanhToanController(JdbcTemplate db, AuthService auth, NotificationService notifications) {
        super(db, auth);
        this.notifications = notifications;
    }

    @Transactional
    @PatchMapping("/{id}")
    public ResponseEntity<?> change(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(header);
        String action = text(body, "action");
        if (!action.equals("pay") && !action.equals("payRemaining") && !action.equals("cancel")) {
            throw new IllegalArgumentException("Thao tác lịch đặt không hợp lệ.");
        }

        List<Map<String, Object>> rows = db.queryForList("SELECT * FROM bookings WHERE id=?", id);
        if (rows.isEmpty()
                || (!"admin".equals(user.get("role"))
                && !safe(rows.get(0).get("customer_email")).equals(safe(user.get("email"))))) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Không tìm thấy lịch đặt."));
        }

        Map<String, Object> old = rows.get(0);
        String status = safe(old.get("status"));
        if (action.equals("pay")) {
            if (!status.equals("Chờ cọc")) {
                return conflict("Lịch đặt này không còn chờ thanh toán.");
            }
            int deposit = old.get("deposit_amount") instanceof Number number ? number.intValue() : 0;
            db.update("UPDATE bookings SET status='Chờ xác nhận',payment='Đã cọc' WHERE id=?", id);
            db.update(
                    "INSERT INTO payments(id,booking_id,amount,payment_type,transaction_code,status) VALUES(?,?,?,?,?,?)",
                    "PM" + UUID.randomUUID().toString().replace("-", "").substring(0, 20), id, deposit, "DEPOSIT",
                    "DEMO-" + id, "SUCCESS");
        } else if (action.equals("payRemaining")) {
            if (!status.equals("Đã xác nhận")) {
                return conflict("Chỉ đơn đã xác nhận mới được thanh toán phần còn lại.");
            }
            Integer existing = db.queryForObject(
                    "SELECT COUNT(*) FROM payments WHERE booking_id=? AND payment_type='REMAINING' AND status IN ('SUCCESS','RECONCILED')",
                    Integer.class, id);
            if (existing != null && existing > 0) {
                return ResponseEntity.ok(Map.of("booking", booking(db.queryForMap("SELECT * FROM bookings WHERE id=?", id))));
            }
            int total = ((Number) old.get("price")).intValue();
            int deposit = old.get("deposit_amount") instanceof Number number ? number.intValue() : 0;
            int remaining = Math.max(0, total - deposit);
            db.update(
                    "INSERT INTO payments(id,booking_id,amount,payment_type,transaction_code,status) VALUES(?,?,?,?,?,?)",
                    "PM" + UUID.randomUUID().toString().replace("-", "").substring(0, 20), id, remaining, "REMAINING",
                    "DEMO-REMAINING-" + id, "SUCCESS");
            db.update("UPDATE bookings SET payment='Đã thanh toán đủ' WHERE id=?", id);
        } else {
            if (status.equals("Đã hủy") || status.equals("Đã hoàn thành")) {
                return conflict("Lịch đặt này không thể hủy.");
            }
            LocalDateTime start = LocalDateTime.of(
                    LocalDate.parse(safe(old.get("booking_date"))),
                    LocalTime.parse(safe(old.get("time_slot"))));
            boolean refundable = !start.minusHours(24).isBefore(LocalDateTime.now());
            if (!"admin".equals(user.get("role")) && !refundable) {
                return conflict("Chỉ được hủy sân trước giờ chơi ít nhất 24 tiếng.");
            }
            db.update("UPDATE bookings SET status='Đã hủy' WHERE id=?", id);
            if (refundable) {
                Integer alreadyRefunded = db.queryForObject(
                        "SELECT COUNT(*) FROM payments WHERE booking_id=? AND payment_type='REFUND' AND status='SUCCESS'",
                        Integer.class, id);
                if (alreadyRefunded == null || alreadyRefunded == 0) {
                    Integer deposit = db.queryForObject(
                            "SELECT COALESCE(SUM(amount),0) FROM payments WHERE booking_id=? AND payment_type='DEPOSIT' AND status IN ('SUCCESS','RECONCILED')",
                            Integer.class, id);
                    if (deposit != null && deposit > 0) {
                        db.update("INSERT INTO payments(id,booking_id,amount,payment_type,transaction_code,status) VALUES(?,?,?,?,?,?)",
                                "RF" + UUID.randomUUID().toString().replace("-", "").substring(0, 20), id, deposit,
                                "REFUND", "REFUND-CANCEL-" + id, "SUCCESS");
                        db.update("UPDATE bookings SET payment='Đã hoàn cọc' WHERE id=?", id);
                    }
                }
            }
        }
        Map<String, Object> saved = db.queryForMap("SELECT * FROM bookings WHERE id=?", id);
        notifications.notifyBookingStatus(saved, safe(saved.get("status")));
        return ResponseEntity.ok(Map.of("booking", booking(saved)));
    }

    @Transactional
    @PatchMapping("/{id}/reschedule")
    public ResponseEntity<?> reschedule(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(header);
        Map<String, Object> old = db.queryForMap("SELECT * FROM bookings WHERE id=?", id);
        boolean operator = List.of("manager", "admin").contains(user.get("role"));
        if (!operator && !safe(old.get("customer_email")).equals(safe(user.get("email")))) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Không tìm thấy lịch đặt."));
        }
        String current = safe(old.get("status"));
        if (List.of("Hoàn thành", "Đã hủy", "Từ chối", "Hết hạn").contains(current)) {
            return conflict("Đơn hiện tại không thể đổi lịch.");
        }
        String courtId = text(body, "courtId").isBlank() ? safe(old.get("court_id")) : text(body, "courtId").trim();
        String date = text(body, "date").trim();
        String time = text(body, "time").trim();
        LocalDate day;
        LocalTime slot;
        try {
            day = LocalDate.parse(date);
            slot = LocalTime.parse(time);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Ngày hoặc khung giờ mới không hợp lệ.");
        }
        Map<String, Object> court = db.queryForMap("SELECT * FROM courts WHERE id=? AND status='ACTIVE'", courtId);
        LocalDateTime startAt = LocalDateTime.of(day, slot);
        LocalDateTime endAt = startAt.plusHours(1);
        Integer maintenance = db.queryForObject(
                "SELECT COUNT(*) FROM maintenance WHERE court_id=? AND status='APPROVED' AND start_at < ? AND end_at > ?",
                Integer.class, courtId, endAt, startAt);
        if (maintenance != null && maintenance > 0) throw new IllegalArgumentException("Sân đang bảo trì trong khung giờ mới.");
        Integer duplicate = db.queryForObject(
                "SELECT COUNT(*) FROM bookings WHERE court_id=? AND booking_date=? AND time_slot=? AND active_slot=1 AND id<>?",
                Integer.class, courtId, date, time, id);
        if (duplicate != null && duplicate > 0) return conflict("Khung giờ mới đã có đơn khác.");
        int price = resolvePrice(courtId, day, time);
        if (price <= 0) throw new IllegalArgumentException("Sân chưa có giá thuê hợp lệ.");
        int deposit = Math.round(price * currentDepositRate() / 100f);
        String newId = "BK" + UUID.randomUUID().toString().replace("-", "").substring(0, 24);
        db.update("UPDATE bookings SET status='Đã hủy' WHERE id=?", id);
        db.update("INSERT INTO bookings(id,customer_email,customer_name,court_id,court_name,address,booking_date,time_slot,price,deposit_amount,status,payment) VALUES(?,?,?,?,?,?,?,?,?,?,'Chờ cọc','Chưa thanh toán')",
                newId, old.get("customer_email"), old.get("customer_name"), court.get("id"), court.get("name"), court.get("address"), date, time, price, deposit);
        Map<String, Object> cancelled = db.queryForMap("SELECT * FROM bookings WHERE id=?", id);
        Map<String, Object> created = db.queryForMap("SELECT * FROM bookings WHERE id=?", newId);
        notifications.notifyBookingStatus(cancelled, safe(cancelled.get("status")));
        notifications.notifyBookingStatus(created, safe(created.get("status")));
        return ResponseEntity.ok(Map.of("oldBookingId", id, "booking", booking(created)));
    }

    private ResponseEntity<?> conflict(String message) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", message));
    }
}
