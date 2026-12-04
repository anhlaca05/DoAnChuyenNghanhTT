package vn.sanvui.api.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.sanvui.api.security.AuthService;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.service.NotificationService;

@RestController
@RequestMapping("/api/manager")
public class BanQuanLyController extends FeatureSupport {
    private final NotificationService notifications;

    public BanQuanLyController(JdbcTemplate db, AuthService auth, NotificationService notifications) {
        super(db, auth);
        this.notifications = notifications;
    }

    private Map<String, Object> manager(String header) {
        return requireAnyRole(header, "manager", "admin");
    }

    @GetMapping("/time-slots")
    public Map<String, Object> timeSlots(@RequestHeader(value = "Authorization", required = false) String header) {
        manager(header);
        return Map.of("timeSlots", db.queryForList("SELECT * FROM time_slots ORDER BY start_time"));
    }

    @PostMapping("/time-slots")
    public ResponseEntity<?> createTimeSlot(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        manager(header);
        String id = text(body, "id").trim();
        String start = text(body, "startTime").trim();
        String end = text(body, "endTime").trim();
        if (id.isBlank() || start.isBlank() || end.isBlank() || start.compareTo(end) >= 0) throw new IllegalArgumentException("Khung giờ không hợp lệ.");
        db.update("INSERT INTO time_slots(id,start_time,end_time,status) VALUES(?,?,?,'ACTIVE')", id, start, end);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", id, "startTime", start, "endTime", end, "status", "ACTIVE"));
    }

    @PatchMapping("/time-slots/{id}")
    public Map<String, Object> updateTimeSlot(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        manager(header);
        String status = text(body, "status").trim().toUpperCase();
        if (!(status.equals("ACTIVE") || status.equals("INACTIVE"))) throw new IllegalArgumentException("Trạng thái khung giờ không hợp lệ.");
        if (db.update("UPDATE time_slots SET status=? WHERE id=?", status, id) == 0) throw new java.util.NoSuchElementException("Không tìm thấy khung giờ.");
        return Map.of("id", id, "status", status);
    }

    @GetMapping("/pricing")
    public Map<String, Object> pricing(@RequestHeader(value = "Authorization", required = false) String header) {
        manager(header);
        return Map.of("pricing", db.queryForList("SELECT * FROM pricing ORDER BY effective_from DESC"));
    }

    @PostMapping("/pricing")
    public ResponseEntity<?> createPricing(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        manager(header);
        String id = "BG" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        int price = ((Number) body.getOrDefault("price", 0)).intValue();
        String dayType = text(body, "dayType").trim().toUpperCase();
        String effectiveFrom = text(body, "effectiveFrom").trim();
        if (price <= 0 || !List.of("WEEKDAY", "WEEKEND", "ALL").contains(dayType)) {
            throw new IllegalArgumentException("Đơn giá hoặc loại ngày không hợp lệ.");
        }
        try {
            LocalDate.parse(effectiveFrom);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Ngày áp dụng bảng giá không hợp lệ.");
        }
        db.update("INSERT INTO pricing(id,court_id,time_slot_id,day_type,price,effective_from,status) VALUES(?,?,?,?,?,?,'PENDING')",
                id, text(body, "courtId"), text(body, "timeSlotId"), dayType, price, effectiveFrom);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", id, "status", "PENDING"));
    }

    @PatchMapping("/pricing/{id}/approve")
    public Map<String, Object> approvePricing(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id) {
        manager(header);
        Map<String, Object> row = db.queryForMap("SELECT * FROM pricing WHERE id=?", id);
        db.update("UPDATE pricing SET status='INACTIVE' WHERE court_id=? AND time_slot_id=? AND day_type=? AND status='ACTIVE' AND id<>?",
                row.get("court_id"), row.get("time_slot_id"), row.get("day_type"), id);
        if (db.update("UPDATE pricing SET status='ACTIVE' WHERE id=?", id) == 0) throw new java.util.NoSuchElementException("Không tìm thấy bảng giá.");
        return Map.of("id", id, "status", "ACTIVE");
    }

    @PatchMapping("/maintenance/{id}/approve")
    public Map<String, Object> approveMaintenance(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        manager(header);
        String status = text(body, "status").trim().toUpperCase();
        if (!(status.equals("APPROVED") || status.equals("REJECTED"))) throw new IllegalArgumentException("Trạng thái bảo trì không hợp lệ.");
        if (db.update("UPDATE maintenance SET status=? WHERE id=?", status, id) == 0) throw new java.util.NoSuchElementException("Không tìm thấy đề xuất bảo trì.");
        return Map.of("id", id, "status", status);
    }

    @GetMapping("/reports")
    public Map<String, Object> reports(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to) {
        manager(header);
        LocalDate defaultStart = LocalDate.now().withDayOfMonth(1);
        LocalDate defaultEnd = defaultStart.plusMonths(1);
        String start = from == null || from.isBlank() ? defaultStart.toString() : from;
        String end = to == null || to.isBlank() ? defaultEnd.toString() : to;
        long days = Math.max(1, ChronoUnit.DAYS.between(LocalDate.parse(start), LocalDate.parse(end)));
        Map<String, Object> summary = db.queryForMap(
                "SELECT COALESCE(SUM(CASE WHEN p.status IN ('SUCCESS','RECONCILED') AND p.payment_type='REFUND' THEN -p.amount "
                        + "WHEN p.status IN ('SUCCESS','RECONCILED') THEN p.amount ELSE 0 END),0) revenue, "
                        + "COUNT(DISTINCT CASE WHEN b.status NOT IN ('Đã hủy','Từ chối','Hết hạn') THEN b.id END) bookings "
                        + "FROM bookings b LEFT JOIN payments p ON p.booking_id=b.id "
                        + "WHERE b.booking_date>=? AND b.booking_date<?",
                start, end);
        List<Map<String, Object>> byCourt = db.queryForList(
                "SELECT b.court_id,b.court_name,COUNT(DISTINCT CASE WHEN b.status NOT IN ('Đã hủy','Từ chối','Hết hạn') THEN b.id END) bookings, "
                        + "COALESCE(SUM(CASE WHEN p.status IN ('SUCCESS','RECONCILED') AND p.payment_type='REFUND' THEN -p.amount "
                        + "WHEN p.status IN ('SUCCESS','RECONCILED') THEN p.amount ELSE 0 END),0) revenue "
                        + "FROM bookings b LEFT JOIN payments p ON p.booking_id=b.id "
                        + "WHERE b.booking_date>=? AND b.booking_date<? "
                        + "GROUP BY b.court_id,b.court_name ORDER BY revenue DESC", start, end);
        long totalSlots = ((Number) db.queryForObject(
                "SELECT COALESCE(SUM(JSON_LENGTH(slots)),0) FROM courts WHERE status='ACTIVE'", Long.class)).longValue() * days;
        long occupiedSlots = ((Number) db.queryForObject(
                "SELECT COUNT(DISTINCT CONCAT(court_id,'|',booking_date,'|',time_slot)) FROM bookings "
                        + "WHERE booking_date>=? AND booking_date<? AND status NOT IN ('Đã hủy','Từ chối','Hết hạn')",
                Long.class, start, end)).longValue();
        summary.put("occupancyRate", totalSlots == 0 ? 0 : Math.round(occupiedSlots * 1000d / totalSlots) / 10d);
        for (Map<String, Object> row : byCourt) {
            String courtId = String.valueOf(row.get("court_id"));
            Long courtSlotsPerDay = db.queryForObject("SELECT JSON_LENGTH(slots) FROM courts WHERE id=?", Long.class, courtId);
            Long courtOccupied = db.queryForObject(
                    "SELECT COUNT(DISTINCT CONCAT(booking_date,'|',time_slot)) FROM bookings WHERE court_id=? AND booking_date>=? AND booking_date<? "
                            + "AND status NOT IN ('Đã hủy','Từ chối','Hết hạn')",
                    Long.class, courtId, start, end);
            long capacity = (courtSlotsPerDay == null ? 0 : courtSlotsPerDay) * days;
            row.put("occupancyRate", capacity == 0 ? 0 : Math.round((courtOccupied == null ? 0 : courtOccupied) * 1000d / capacity) / 10d);
        }
        return Map.of("summary", summary, "byCourt", byCourt);
    }

    @GetMapping("/deposit")
    public Map<String, Object> deposit(@RequestHeader(value = "Authorization", required = false) String header) {
        manager(header);
        return Map.of("currentRate", currentDepositRate(), "minimum", 1, "maximum", 100);
    }

    @PutMapping("/deposit")
    public Map<String, Object> updateDeposit(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = manager(header);
        int rate = ((Number) body.getOrDefault("rate", 0)).intValue();
        if (rate <= 0 || rate > 100) throw new IllegalArgumentException("Tỷ lệ cọc phải lớn hơn 0% và không vượt quá 100%.");
        db.update(
                "INSERT INTO system_settings(setting_key,setting_value,updated_by) VALUES('deposit_rate',?,?) "
                        + "ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value),updated_by=VALUES(updated_by)",
                String.valueOf(rate), user.get("email"));
        return Map.of("rate", rate, "message", "Đã ghi nhận tỷ lệ cọc.");
    }

    /** Xử lý các đơn bị ảnh hưởng sau khi lịch bảo trì đã được duyệt. */
    @PostMapping("/maintenance/{id}/resolve")
    @Transactional
    public Map<String, Object> resolveMaintenance(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, Object> body) {
        manager(header);
        Map<String, Object> maintenance = db.queryForMap("SELECT * FROM maintenance WHERE id=?", id);
        if (!"APPROVED".equals(safe(maintenance.get("status")))) {
            throw new IllegalArgumentException("Chỉ lịch bảo trì đã được duyệt mới có thể xử lý đơn ảnh hưởng.");
        }
        String action = body == null ? "CANCEL_REFUND" : text(body, "action").trim().toUpperCase();
        if (!action.equals("CANCEL_REFUND") && !action.equals("NOTIFY")) {
            throw new IllegalArgumentException("Cách xử lý phải là CANCEL_REFUND hoặc NOTIFY.");
        }
        List<Map<String, Object>> affected = db.queryForList(
                "SELECT b.* FROM bookings b WHERE b.court_id=? AND b.active_slot=1 "
                        + "AND STR_TO_DATE(CONCAT(b.booking_date,' ',b.time_slot), '%Y-%m-%d %H:%i:%s') < ? "
                        + "AND DATE_ADD(STR_TO_DATE(CONCAT(b.booking_date,' ',b.time_slot), '%Y-%m-%d %H:%i:%s'), INTERVAL 1 HOUR) > ?",
                maintenance.get("court_id"), maintenance.get("end_at"), maintenance.get("start_at"));
        int processed = 0;
        for (Map<String, Object> booking : affected) {
            if (action.equals("CANCEL_REFUND")) {
                db.update("UPDATE bookings SET status='Đã hủy' WHERE id=? AND active_slot=1", booking.get("id"));
                refundDepositIfNeeded(safe(booking.get("id")));
                booking.put("status", "Đã hủy");
            }
            notifications.notifyBookingStatus(booking, action.equals("CANCEL_REFUND") ? "Đã hủy do bảo trì" : "Bị ảnh hưởng bởi lịch bảo trì");
            processed++;
        }
        return Map.of("maintenanceId", id, "action", action, "processed", processed);
    }

    private void refundDepositIfNeeded(String bookingId) {
        Integer refunded = db.queryForObject(
                "SELECT COUNT(*) FROM payments WHERE booking_id=? AND payment_type='REFUND' AND status IN ('SUCCESS','RECONCILED')",
                Integer.class, bookingId);
        if (refunded != null && refunded > 0) return;
        Integer deposit = db.queryForObject(
                "SELECT COALESCE(SUM(amount),0) FROM payments WHERE booking_id=? AND payment_type='DEPOSIT' AND status IN ('SUCCESS','RECONCILED')",
                Integer.class, bookingId);
        if (deposit == null || deposit <= 0) return;
        db.update("INSERT INTO payments(id,booking_id,amount,payment_type,transaction_code,status) VALUES(?,?,?,?,?,?)",
                "RF" + UUID.randomUUID().toString().replace("-", "").substring(0, 20), bookingId, deposit,
                "REFUND", "REFUND-MAINTENANCE-" + bookingId, "SUCCESS");
        db.update("UPDATE bookings SET payment='Đã hoàn cọc' WHERE id=?", bookingId);
    }
}

