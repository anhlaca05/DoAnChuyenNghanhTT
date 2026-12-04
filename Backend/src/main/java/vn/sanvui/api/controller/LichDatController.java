package vn.sanvui.api.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.sanvui.api.security.AuthService;
import vn.sanvui.api.service.FeatureSupport;

@RestController
@RequestMapping("/api")
public class LichDatController extends FeatureSupport {
    public LichDatController(JdbcTemplate db, AuthService auth) {
        super(db, auth);
    }

    @GetMapping("/data")
    public Map<String, Object> data(
            @RequestHeader(value = "Authorization", required = false) String header) {
        Map<String, Object> user = requireUser(header);
        boolean admin = "admin".equals(user.get("role"));
        List<Map<String, Object>> rows = admin
                ? db.queryForList("SELECT * FROM bookings ORDER BY created_at DESC")
                : db.queryForList(
                        "SELECT * FROM bookings WHERE customer_email=? ORDER BY created_at DESC",
                        user.get("email"));

        Map<String, Object> profiles = new LinkedHashMap<>();
        if (admin) {
            for (Map<String, Object> profile : db.queryForList(
                    "SELECT username,email,name,phone,role,status FROM accounts WHERE role='customer' ORDER BY created_at DESC")) {
                profile.put("id", profile.get("email"));
                profiles.put(safe(profile.get("email")).toLowerCase(), profile);
            }
        }
        return Map.of(
                "bookings", rows.stream().map(this::booking).toList(),
                "courts", courts(),
                "reviews", reviews(),
                "profiles", profiles);
    }

    @GetMapping("/payments")
    public Map<String, Object> payments(
            @RequestHeader(value = "Authorization", required = false) String header) {
        Map<String, Object> user = requireUser(header);
        return Map.of("payments", db.queryForList(
                "SELECT p.* FROM payments p JOIN bookings b ON b.id=p.booking_id "
                        + "WHERE b.customer_email=? ORDER BY p.created_at DESC",
                user.get("email")));
    }
}
