package vn.sanvui.api.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.sanvui.api.security.AuthService;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.service.NotificationService;

@RestController
@RequestMapping("/api/staff")
public class VanHanhController extends FeatureSupport {
    private final NotificationService notifications;

    public VanHanhController(JdbcTemplate db, AuthService auth, NotificationService notifications) {
        super(db, auth);
        this.notifications = notifications;
    }

    private Map<String, Object> operator(String header) {
        return requireAnyRole(header, "manager", "admin");
    }

    @GetMapping("/bookings")
    public Map<String, Object> bookings(@RequestHeader(value = "Authorization", required = false) String header) {
        operator(header);
        return Map.of("bookings", db.queryForList("SELECT * FROM bookings ORDER BY created_at DESC").stream().map(this::booking).toList());
    }

    @GetMapping("/customers")
    public Map<String, Object> customers(@RequestHeader(value = "Authorization", required = false) String header) {
        operator(header);
        return Map.of("customers", db.queryForList(
                "SELECT a.username,a.email,a.name,a.phone,a.status,COUNT(b.id) bookings "
                        + "FROM accounts a LEFT JOIN bookings b ON b.customer_email=a.email "
                        + "WHERE a.role='customer' GROUP BY a.id ORDER BY a.created_at DESC"));
    }

    @GetMapping("/customers/{email}/bookings")
    public Map<String, Object> customerBookings(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String email) {
        operator(header);
        return Map.of("bookings", db.queryForList("SELECT * FROM bookings WHERE customer_email=? ORDER BY created_at DESC", email.toLowerCase())
                .stream().map(this::booking).toList());
    }

    @PatchMapping("/bookings/{id}")
    @Transactional
    public ResponseEntity<?> updateBooking(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        operator(header);
        String action = text(body, "action").trim().toLowerCase();
        List<Map<String, Object>> rows = db.queryForList("SELECT * FROM bookings WHERE id=?", id);
        if (rows.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Không tìm thấy đơn đặt sân."));
        String current = safe(rows.get(0).get("status"));
        String next;
        switch (action) {
            case "confirm" -> { if (!current.equals("Chờ xác nhận")) return conflict("Đơn chưa đủ điều kiện xác nhận."); next = "Đã xác nhận"; }
            case "reject" -> { if (!current.equals("Chờ xác nhận")) return conflict("Chỉ đơn chờ xác nhận mới được từ chối."); next = "Từ chối"; }
            case "cancel" -> { if (current.equals("Hoàn thành") || current.equals("Đã hủy")) return conflict("Đơn không thể hủy."); next = "Đã hủy"; }
            case "complete" -> {
                if (!current.equals("Đã xác nhận")) return conflict("Chỉ đơn đã xác nhận mới được hoàn thành.");
                int total = ((Number) rows.get(0).get("price")).intValue();
                Integer paid = db.queryForObject(
                        "SELECT COALESCE(SUM(amount),0) FROM payments WHERE booking_id=? AND payment_type IN ('DEPOSIT','REMAINING') AND status IN ('SUCCESS','RECONCILED')",
                        Integer.class, id);
                if (paid == null || paid < total) return conflict("Đơn phải được thanh toán đủ trước khi hoàn thành.");
                next = "Hoàn thành";
            }
            default -> { return ResponseEntity.badRequest().body(Map.of("error", "Thao tác đơn đặt sân không hợp lệ.")); }
        }
        db.update("UPDATE bookings SET status=? WHERE id=?", next, id);
        if (action.equals("reject") || action.equals("cancel")) {
            refundDepositIfNeeded(id, action.toUpperCase());
        }
        Map<String, Object> saved = db.queryForMap("SELECT * FROM bookings WHERE id=?", id);
        notifications.notifyBookingStatus(saved, safe(saved.get("status")));
        return ResponseEntity.ok(Map.of("booking", booking(saved)));
    }

    private void refundDepositIfNeeded(String bookingId, String reason) {
        Integer alreadyRefunded = db.queryForObject(
                "SELECT COUNT(*) FROM payments WHERE booking_id=? AND payment_type='REFUND' AND status='SUCCESS'",
                Integer.class, bookingId);
        if (alreadyRefunded != null && alreadyRefunded > 0) return;
        Integer deposit = db.queryForObject(
                "SELECT COALESCE(SUM(amount),0) FROM payments WHERE booking_id=? AND payment_type='DEPOSIT' AND status IN ('SUCCESS','RECONCILED')",
                Integer.class, bookingId);
        if (deposit == null || deposit <= 0) return;
        String refundId = "RF" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        db.update("INSERT INTO payments(id,booking_id,amount,payment_type,transaction_code,status) VALUES(?,?,?,?,?,?)",
                refundId, bookingId, deposit, "REFUND", "REFUND-" + reason + "-" + bookingId, "SUCCESS");
        db.update("UPDATE bookings SET payment='Đã hoàn cọc' WHERE id=?", bookingId);
    }

    @GetMapping("/payments")
    public Map<String, Object> payments(@RequestHeader(value = "Authorization", required = false) String header) {
        operator(header);
        return Map.of("payments", db.queryForList("SELECT * FROM payments ORDER BY created_at DESC"));
    }

    @PatchMapping("/payments/{id}/reconcile")
    public Map<String, Object> reconcile(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id) {
        operator(header);
        if (db.update("UPDATE payments SET status='RECONCILED' WHERE id=?", id) == 0) throw new java.util.NoSuchElementException("Không tìm thấy giao dịch.");
        return Map.of("id", id, "status", "RECONCILED");
    }

    @PostMapping("/payments/{id}/refund")
    @Transactional
    public Map<String, Object> refund(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id) {
        Map<String, Object> user = operator(header);
        Map<String, Object> payment = db.queryForMap("SELECT * FROM payments WHERE id=?", id);
        String type = safe(payment.get("payment_type"));
        String status = safe(payment.get("status"));
        if (!(type.equals("DEPOSIT") || type.equals("REMAINING")) || !(status.equals("SUCCESS") || status.equals("RECONCILED"))) {
            throw new IllegalArgumentException("Chỉ giao dịch đã thu thành công mới được hoàn tiền.");
        }
        Integer alreadyRefunded = db.queryForObject(
                "SELECT COUNT(*) FROM payments WHERE booking_id=? AND payment_type='REFUND' AND status='SUCCESS'",
                Integer.class, payment.get("booking_id"));
        if (alreadyRefunded != null && alreadyRefunded > 0) {
            throw new IllegalArgumentException("Đơn này đã được hoàn tiền.");
        }
        String refundId = "RF" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        db.update("INSERT INTO payments(id,booking_id,amount,payment_type,transaction_code,status) VALUES(?,?,?,?,?,?)",
                refundId, payment.get("booking_id"), payment.get("amount"), "REFUND", "REFUND-" + id, "SUCCESS");
        db.update("UPDATE bookings SET payment='Đã hoàn cọc' WHERE id=?", payment.get("booking_id"));
        return Map.of("id", refundId, "bookingId", payment.get("booking_id"), "processedBy", user.get("email"), "status", "SUCCESS");
    }

    @GetMapping("/reviews")
    public Map<String, Object> reviews(@RequestHeader(value = "Authorization", required = false) String header) {
        operator(header);
        return Map.of("reviews", reviews());
    }

    @PatchMapping("/reviews/{id}/reply")
    public Map<String, Object> reply(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = operator(header);
        String reply = text(body, "reply").trim();
        if (reply.isBlank()) throw new IllegalArgumentException("Nội dung phản hồi không được để trống.");
        if (db.update("UPDATE reviews SET reply_text=?,replied_by=?,replied_at=NOW() WHERE id=? AND (reply_text IS NULL OR reply_text='')",
                reply, user.get("email"), id) == 0) throw new IllegalArgumentException("Đánh giá không tồn tại hoặc đã được phản hồi.");
        return Map.of("message", "Đã gửi phản hồi.");
    }

    @GetMapping("/maintenance")
    public Map<String, Object> maintenance(@RequestHeader(value = "Authorization", required = false) String header) {
        operator(header);
        return Map.of("maintenance", db.queryForList("SELECT * FROM maintenance ORDER BY created_at DESC"));
    }

    @GetMapping("/maintenance/{id}/affected")
    public Map<String, Object> affectedBookings(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id) {
        operator(header);
        String sql = "SELECT b.id,b.customer_email,c.name court_name,b.booking_date,b.time_slot,b.status,b.deposit_amount "
                + "FROM maintenance m JOIN bookings b ON b.court_id=m.court_id "
                + "JOIN courts c ON c.id=b.court_id "
                + "WHERE m.id=? AND b.active_slot=1 "
                + "AND STR_TO_DATE(CONCAT(b.booking_date,' ',b.time_slot),'%Y-%m-%d %H:%i:%s') < m.end_at "
                + "AND DATE_ADD(STR_TO_DATE(CONCAT(b.booking_date,' ',b.time_slot),'%Y-%m-%d %H:%i:%s'), INTERVAL 1 HOUR) > m.start_at "
                + "ORDER BY b.booking_date,b.time_slot";
        return Map.of("bookings", db.queryForList(sql, id).stream().map(this::booking).toList());
    }

    @GetMapping("/time-slots")
    public Map<String, Object> timeSlots(@RequestHeader(value = "Authorization", required = false) String header) {
        operator(header);
        return Map.of("timeSlots", db.queryForList("SELECT * FROM time_slots ORDER BY start_time"));
    }

    @PostMapping("/time-slots")
    public ResponseEntity<?> createTimeSlot(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        operator(header);
        String id = text(body, "id").trim();
        String start = text(body, "startTime").trim();
        String end = text(body, "endTime").trim();
        if (id.isBlank() || start.isBlank() || end.isBlank() || start.compareTo(end) >= 0) {
            throw new IllegalArgumentException("Khung giờ không hợp lệ.");
        }
        db.update("INSERT INTO time_slots(id,start_time,end_time,status) VALUES(?,?,?,'ACTIVE')", id, start, end);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", id, "status", "ACTIVE"));
    }

    @PostMapping("/maintenance")
    public ResponseEntity<?> proposeMaintenance(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireAnyRole(header, "manager", "admin");
        String courtId = text(body, "courtId");
        String reason = text(body, "reason").trim();
        LocalDateTime start = LocalDateTime.parse(text(body, "startAt"));
        LocalDateTime end = LocalDateTime.parse(text(body, "endAt"));
        if (courtId.isBlank() || reason.isBlank() || !end.isAfter(start)) throw new IllegalArgumentException("Thông tin bảo trì không hợp lệ.");
        String id = "BT" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        db.update("INSERT INTO maintenance(id,court_id,start_at,end_at,reason,status,created_by) VALUES(?,?,?,?,?,'PENDING',?)",
                id, courtId, start, end, reason, user.get("email"));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", id, "status", "PENDING"));
    }

    private ResponseEntity<?> conflict(String message) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", message));
    }
}

