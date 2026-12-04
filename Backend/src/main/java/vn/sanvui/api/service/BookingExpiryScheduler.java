package vn.sanvui.api.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class BookingExpiryScheduler {
    private final JdbcTemplate db;
    private final NotificationService notifications;

    public BookingExpiryScheduler(JdbcTemplate db, NotificationService notifications) {
        this.db = db;
        this.notifications = notifications;
    }

    @Scheduled(fixedRate = 60_000)
    public void expireUnpaidHolds() {
        var expired = db.queryForList(
                "SELECT * FROM bookings WHERE status='Chờ cọc' AND created_at < DATE_SUB(NOW(), INTERVAL 15 MINUTE)");
        for (var booking : expired) {
            if (db.update("UPDATE bookings SET status='Hết hạn' WHERE id=? AND status='Chờ cọc'", booking.get("id")) > 0) {
                booking.put("status", "Hết hạn");
                notifications.notifyBookingStatus(booking, "Hết hạn");
            }
        }
    }
}

