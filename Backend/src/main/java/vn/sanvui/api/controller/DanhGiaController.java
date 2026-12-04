package vn.sanvui.api.controller;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.sanvui.api.security.AuthService;
import vn.sanvui.api.service.FeatureSupport;

@RestController
@RequestMapping("/api/reviews")
public class DanhGiaController extends FeatureSupport {
    public DanhGiaController(JdbcTemplate db, AuthService auth) {
        super(db, auth);
    }

    @Transactional
    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(header);
        String bookingId = text(body, "bookingId").trim();
        String court = text(body, "courtName").trim();
        String comment = text(body, "comment").trim();
        int rating = ((Number) body.getOrDefault("rating", 0)).intValue();

        if (bookingId.isBlank()
                || court.isBlank()
                || court.length() > 180
                || comment.isBlank()
                || comment.length() > 2000
                || rating < 1
                || rating > 5) {
            throw new IllegalArgumentException("Thông tin đánh giá không hợp lệ.");
        }

        List<Map<String, Object>> completedRows = db.queryForList(
                "SELECT b.court_name,b.price,COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.booking_id=b.id AND p.payment_type IN ('DEPOSIT','REMAINING') AND p.status IN ('SUCCESS','RECONCILED')),0) paid "
                        + "FROM bookings b WHERE b.id=? AND b.customer_email=? AND b.status='Hoàn thành'",
                bookingId, user.get("email"));
        if (completedRows.isEmpty()
                || !court.equals(safe(completedRows.get(0).get("court_name")))
                || ((Number) completedRows.get(0).get("paid")).intValue() < ((Number) completedRows.get(0).get("price")).intValue()) {
            throw new IllegalArgumentException("Chỉ đúng đơn đã hoàn thành của chính bạn mới được đánh giá.");
        }
        Integer alreadyReviewed = db.queryForObject(
                "SELECT COUNT(*) FROM reviews WHERE booking_id=?",
                Integer.class, bookingId);
        if (alreadyReviewed != null && alreadyReviewed > 0) {
            throw new IllegalArgumentException("Mỗi đơn hoàn thành chỉ được đánh giá một lần.");
        }

        String id = "RV" + UUID.randomUUID().toString().replace("-", "").substring(0, 24);
        db.update(
                "INSERT INTO reviews(id,booking_id,account_email,author_name,court_name,rating,comment) "
                        + "VALUES(?,?,?,?,?,?,?)",
                id,
                bookingId,
                user.get("email"),
                user.get("name"),
                court,
                rating,
                comment);
        db.update("UPDATE courts SET review_count=(SELECT COUNT(*) FROM reviews WHERE court_name=?), rating=(SELECT COALESCE(AVG(rating),0) FROM reviews WHERE court_name=?) WHERE name=?",
                court, court, court);

        Map<String, Object> savedReview = Map.of(
                "id", id,
                "bookingId", bookingId,
                "author", user.get("name"),
                "authorId", user.get("email"),
                "courtName", court,
                "rating", rating,
                "comment", comment,
                "date", LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("review", savedReview));
    }
}
