package vn.sanvui.api.controller;

import java.util.Map;
import java.util.List;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.security.AuthService;

@RestController
@RequestMapping("/api")
public class TimSanController extends FeatureSupport {
    public TimSanController(JdbcTemplate db, AuthService auth) {
        super(db, auth);
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        db.queryForObject("SELECT 1", Integer.class);
        return Map.of("status", "ok", "database", "connected");
    }

    @GetMapping("/public-data")
    public Map<String, Object> publicData() {
        return Map.of("courts", courts(), "reviews", reviews());
    }

    /** Tra cứu sân theo môn, khu vực, ngày và khung giờ. */
    @GetMapping("/courts")
    public Map<String, Object> search(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String time) {
        LocalDate day = null;
        if (date != null && !date.isBlank()) {
            try {
                day = LocalDate.parse(date);
            } catch (Exception ex) {
                throw new IllegalArgumentException("Ngày tra cứu không hợp lệ.");
            }
        }
        final LocalDate requestedDay = day;
        List<Map<String, Object>> result = courts().stream()
                .filter(court -> category == null || category.isBlank()
                        || safe(court.get("category")).equalsIgnoreCase(category.trim()))
                .filter(court -> area == null || area.isBlank()
                        || safe(court.get("area")).toLowerCase().contains(area.trim().toLowerCase()))
                .filter(court -> requestedDay == null || time == null || time.isBlank()
                        || "AVAILABLE".equals(slotStatus(safe(court.get("id")), requestedDay, time.trim())))
                .toList();
        return Map.of(
                "filters", Map.of("category", safe(category), "area", safe(area), "date", safe(date), "time", safe(time)),
                "courts", result);
    }

    @GetMapping("/courts/{id}/availability")
    public Map<String, Object> availability(@PathVariable String id, @RequestParam String date) {
        LocalDate day;
        try {
            day = LocalDate.parse(date);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Ngày tra cứu không hợp lệ.");
        }
        Map<String, Object> court = db.queryForMap("SELECT id,name,price,status,slots FROM courts WHERE id=?", id);
        List<Map<String, Object>> result = new ArrayList<>();
        String rawSlots = String.valueOf(court.get("slots")).replace("[", "").replace("]", "").replace("\"", "");
        for (String raw : rawSlots.split(",")) {
            String time = raw.trim();
            if (time.isBlank()) continue;
            String status = slotStatus(id, day, time);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("time", time);
            item.put("status", status);
            item.put("price", resolvePrice(id, day, time));
            result.add(item);
        }
        return Map.of("courtId", id, "date", date, "slots", result);
    }

    private String slotStatus(String courtId, LocalDate day, String time) {
        LocalTime startTime;
        try {
            startTime = LocalTime.parse(time);
        } catch (Exception ex) {
            return "INVALID";
        }
        Map<String, Object> court = db.queryForMap("SELECT status FROM courts WHERE id=?", courtId);
        LocalDateTime start = LocalDateTime.of(day, startTime);
        if (start.isBefore(LocalDateTime.now())) return "EXPIRED";
        Integer maintenance = db.queryForObject(
                "SELECT COUNT(*) FROM maintenance WHERE court_id=? AND status='APPROVED' AND start_at < ? AND end_at > ?",
                Integer.class, courtId, start.plusHours(1), start);
        Integer booked = db.queryForObject(
                "SELECT COUNT(*) FROM bookings WHERE court_id=? AND booking_date=? AND time_slot=? AND active_slot=1",
                Integer.class, courtId, day, time);
        return !"ACTIVE".equalsIgnoreCase(safe(court.get("status"))) ? "CLOSED"
                : maintenance != null && maintenance > 0 ? "MAINTENANCE"
                : booked != null && booked > 0 ? "BOOKED" : "AVAILABLE";
    }
}
