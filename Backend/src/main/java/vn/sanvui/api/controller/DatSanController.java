package vn.sanvui.api.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.PostMapping;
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
public class DatSanController extends FeatureSupport {
    private final NotificationService notifications;

    public DatSanController(JdbcTemplate db, AuthService auth, NotificationService notifications) {
        super(db, auth);
        this.notifications = notifications;
    }

    @Transactional
    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(header);
        String courtId = text(body, "courtId");
        String date = text(body, "date");
        String time = text(body, "time");
        LocalDate day;
        LocalTime slot;
        try {
            day = LocalDate.parse(date);
            slot = LocalTime.parse(time);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Ngày hoặc khung giờ không hợp lệ.");
        }

        List<Map<String, Object>> rows = db.queryForList("SELECT * FROM courts WHERE id=?", courtId);
        if (rows.isEmpty()) {
            throw new IllegalArgumentException("Sân không tồn tại.");
        }
        Map<String, Object> court = rows.get(0);
        if (!"ACTIVE".equalsIgnoreCase(safe(court.get("status")))) {
            throw new IllegalArgumentException("Sân hiện không hoạt động.");
        }
        if (!safe(court.get("slots")).contains(time)) {
            throw new IllegalArgumentException("Khung giờ không tồn tại.");
        }
        if (LocalDateTime.of(day, slot).isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Không thể đặt sân vào thời gian đã qua.");
        }
        LocalDateTime startAt = LocalDateTime.of(day, slot);
        LocalDateTime endAt = startAt.plusHours(1);
        Integer maintenanceCount = db.queryForObject(
                "SELECT COUNT(*) FROM maintenance WHERE court_id=? AND status='APPROVED' "
                        + "AND start_at < ? AND end_at > ?",
                Integer.class, courtId, endAt, startAt);
        if (maintenanceCount != null && maintenanceCount > 0) {
            throw new IllegalArgumentException("Sân đang có lịch bảo trì trong khung giờ này.");
        }

        int price = resolvePrice(courtId, day, time);
        if (price <= 0) throw new IllegalArgumentException("Sân chưa có giá thuê hợp lệ.");
        int depositRate = currentDepositRate();
        int deposit = Math.round(price * depositRate / 100f);
        String id = "BK" + UUID.randomUUID().toString().replace("-", "").substring(0, 24);
        try {
            db.update(
                    "INSERT INTO bookings(id,customer_email,customer_name,court_id,court_name,address,booking_date,time_slot,price,deposit_amount,status,payment) "
                            + "VALUES(?,?,?,?,?,?,?,?,?,?,'Chờ cọc','Chưa thanh toán')",
                    id, user.get("email"), user.get("name"), court.get("id"), court.get("name"),
                    court.get("address"), date, time, price, deposit);
        } catch (DuplicateKeyException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Khung giờ này vừa được người khác đặt. Hãy chọn giờ khác."));
        }
        Map<String, Object> saved = db.queryForMap("SELECT * FROM bookings WHERE id=?", id);
        notifications.notifyBookingStatus(saved, safe(saved.get("status")));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("booking", booking(saved)));
    }
}
