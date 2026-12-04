package vn.sanvui.api.controller;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import vn.sanvui.api.service.FeatureSupport;
import vn.sanvui.api.security.AuthService;

@RestController
@RequestMapping("/api/courts")
public class QuanLySanController extends FeatureSupport {
    public QuanLySanController(JdbcTemplate db, AuthService auth) {
        super(db, auth);
    }

    @GetMapping("/management")
    public Map<String, Object> management(@RequestHeader(value = "Authorization", required = false) String header) {
        requireAnyRole(header, "manager", "admin");
        return Map.of("courts", courts());
    }

    @PostMapping
    public Map<String, Object> create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        requireAnyRole(header, "manager", "admin");
        String id = text(body, "id").trim();
        String name = text(body, "name").trim();
        String category = text(body, "category").trim();
        String address = text(body, "address").trim();
        String area = text(body, "area").trim();
        int price = ((Number) body.getOrDefault("price", 0)).intValue();
        if (id.isBlank() || name.isBlank() || category.isBlank() || address.isBlank() || area.isBlank() || price <= 0) {
            throw new IllegalArgumentException("Thông tin sân không hợp lệ.");
        }
        db.update("INSERT INTO courts(id,name,category,address,area,price,unit,slots,badge,initials,status) VALUES(?,?,?,?,?,?, 'giờ', ?, '', ?, 'ACTIVE')",
                id, name, category, address, area, price, "[]", id.substring(0, Math.min(2, id.length())).toUpperCase());
        return Map.of("court", db.queryForMap("SELECT * FROM courts WHERE id=?", id));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        requireAnyRole(header, "manager", "admin");
        String name = text(body, "name").trim();
        String category = text(body, "category").trim();
        String address = text(body, "address").trim();
        String area = text(body, "area").trim();
        String status = text(body, "status").trim().toUpperCase();
        int price = ((Number) body.getOrDefault("price", 0)).intValue();
        if (name.isBlank() || category.isBlank() || address.isBlank() || area.isBlank() || price <= 0) {
            throw new IllegalArgumentException("Thông tin sân không hợp lệ.");
        }
        String nextStatus = status.isBlank() ? "ACTIVE" : status;
        if (!(nextStatus.equals("ACTIVE") || nextStatus.equals("INACTIVE"))) {
            throw new IllegalArgumentException("Trạng thái sân không hợp lệ.");
        }
        if (db.update("UPDATE courts SET name=?,category=?,address=?,area=?,price=?,status=? WHERE id=?",
                name, category, address, area, price, nextStatus, id) == 0) {
            throw new java.util.NoSuchElementException("Không tìm thấy sân.");
        }
        return Map.of("id", id, "status", nextStatus);
    }
    @PutMapping("/{id}/price")
    public Map<String, Object> updatePrice(
            @RequestHeader(value = "Authorization", required = false) String header,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        requireAdmin(header);
        int price = ((Number) body.getOrDefault("price", -1)).intValue();
        if (price < 0 || price > 1_000_000_000) {
            throw new IllegalArgumentException("Giá thuê không hợp lệ.");
        }
        if (db.update("UPDATE courts SET price=? WHERE id=?", price, id) == 0) {
            throw new NoSuchElementException("Không tìm thấy sân.");
        }
        return Map.of("id", id, "price", price);
    }
}
