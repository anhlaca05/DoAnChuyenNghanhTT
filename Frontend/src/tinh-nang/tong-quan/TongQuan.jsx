import { money } from "../../dung-chung/du-lieu";
import { Icon, Status } from "../../dung-chung/giao-dien";

function TongQuan({
  user,
  orders = [],
  courts = [],
  onExplore,
  onBook,
  onOrders,
}) {
  const upcoming = orders
    .filter((order) => !["Đã hủy", "Từ chối", "Hết hạn"].includes(order.status))
    .slice(0, 2);

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Không gian của tôi</div>
          <h1>Chào {user?.name || "Nguyễn An"}, hôm nay bạn muốn chơi gì?</h1>
          <p className="subtitle">
            Tìm sân phù hợp, đặt lịch nhanh và theo dõi mọi đơn đặt sân trong
            một nơi.
          </p>
        </div>
        <button className="btn btn-outline" onClick={() => onOrders?.()}>
          Xem đơn của tôi <Icon name="arrow" />
        </button>
      </div>

      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <h2>Đặt sân trong vài phút</h2>
          <p>
            Chọn môn thể thao, khu vực và khung giờ. Hệ thống sẽ gợi ý sân còn
            trống theo nhu cầu của bạn.
          </p>
          <div className="dashboard-sport-tags">
            <span>Bóng đá</span>
            <span>Cầu lông</span>
            <span>Pickleball</span>
            <span>Tennis</span>
          </div>
        </div>
        <div className="dashboard-hero-search">
          <div className="dashboard-search-row">
            <Icon name="search" />
            <input placeholder="Bạn muốn tìm sân nào?" />
            <button className="btn btn-primary" onClick={() => onExplore?.()}>
              Tìm sân
            </button>
          </div>
          <small>Đặt trước tối đa 30 ngày · Giữ chỗ trong 15 phút</small>
        </div>
      </section>

      <div className="grid stat-grid dashboard-stat-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Đơn sắp tới</span>
            <span className="stat-icon blue-bg">
              <Icon name="calendar" />
            </span>
          </div>
          <div className="stat-value">
            {String(upcoming.length).padStart(2, "0")}
          </div>
          <div className="stat-note">
            <b>
              {orders.filter((order) => order.status === "Chờ cọc").length} đơn
            </b>{" "}
            cần đặt cọc
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Tổng lượt đặt</span>
            <span className="stat-icon mint-bg">
              <Icon name="card" />
            </span>
          </div>
          <div className="stat-value">{orders.length}</div>
          <div className="stat-note">
            <b>Dữ liệu thật</b> từ hệ thống
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Điểm tích lũy</span>
            <span className="stat-icon amber-bg">
              <Icon name="star" />
            </span>
          </div>
          <div className="stat-value">1.280</div>
          <div className="stat-note">
            <b>+180</b> điểm mới
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Ưu đãi hiện có</span>
            <span className="stat-icon purple-bg">
              <Icon name="bell" />
            </span>
          </div>
          <div className="stat-value">04</div>
          <div className="stat-note">
            <b>Có thể dùng</b> ngay hôm nay
          </div>
        </div>
      </div>

      <div className="grid two-col dashboard-content-grid">
        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Lịch đặt sân sắp tới</h2>
                <p className="panel-sub">
                  Các lịch đã xác nhận trong 30 ngày gần nhất.
                </p>
              </div>
              <button className="link-btn" onClick={() => onOrders?.()}>
                Xem tất cả
              </button>
            </div>
            <div className="schedule-list">
              {upcoming.map((order) => (
                <div className="schedule-item" key={order.id}>
                  <div className="date-chip">
                    <strong>{order.date?.split("/")[0]}</strong>
                    <small>THÁNG {order.date?.split("/")[1]}</small>
                  </div>
                  <div className="schedule-main">
                    <b>{order.court}</b>
                    <span>
                      {order.date} · {order.time}
                    </span>
                  </div>
                  <Status
                    tone={order.status.includes("Chờ") ? "pending" : "success"}
                  >
                    {order.status}
                  </Status>
                </div>
              ))}
              {!upcoming.length && (
                <div className="empty-state">Chưa có lịch đặt sắp tới.</div>
              )}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Gợi ý cho bạn</h2>
                <p className="panel-sub">
                  Sân được đánh giá tốt gần khu vực của bạn.
                </p>
              </div>
              <button className="link-btn" onClick={() => onExplore?.()}>
                Khám phá thêm
              </button>
            </div>
            <div className="dashboard-court-grid">
              {courts.slice(0, 3).map((court) => (
                <article className="dashboard-court-card" key={court.id}>
                  <div className="dashboard-court-visual">
                    <span>{court.sport}</span>
                    <b>★ {court.rating}</b>
                  </div>
                  <div className="dashboard-court-body">
                    <h3>{court.name}</h3>
                    <p>{court.type}</p>
                    <div>
                      <strong>{money(court.price)}</strong>
                      <small>/ giờ</small>
                      <button
                        className="tiny-btn"
                        onClick={() => onBook?.(court.id)}
                      >
                        Chọn sân
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Thao tác nhanh</h2>
                <p className="panel-sub">Đi đến đúng chức năng bạn cần.</p>
              </div>
            </div>
            <div className="quick-grid">
              <button className="quick-action" onClick={() => onExplore?.()}>
                <span className="quick-action-icon">
                  <Icon name="search" />
                </span>
                <strong>Tìm sân trống</strong>
                <span>Lọc theo khu vực và giờ chơi</span>
              </button>
              <button className="quick-action" onClick={() => onExplore?.()}>
                <span className="quick-action-icon">
                  <Icon name="card" />
                </span>
                <strong>Thanh toán</strong>
                <span>Kiểm tra khoản đặt cọc</span>
              </button>
              <button className="quick-action" onClick={() => onExplore?.()}>
                <span className="quick-action-icon">
                  <Icon name="star" />
                </span>
                <strong>Đánh giá</strong>
                <span>Chia sẻ trải nghiệm</span>
              </button>
              <button className="quick-action" onClick={() => onExplore?.()}>
                <span className="quick-action-icon">
                  <Icon name="bell" />
                </span>
                <strong>Thông báo</strong>
                <span>3 thông báo chưa đọc</span>
              </button>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2 className="panel-title">Hoạt động gần đây</h2>
                <p className="panel-sub">Cập nhật từ tài khoản của bạn.</p>
              </div>
            </div>
            <div className="activity-list">
              {orders.slice(0, 3).map((order) => (
                <div className="activity" key={order.id}>
                  <div className="avatar">MA</div>
                  <div className="activity-main">
                    <b>{order.customer}</b> đã tạo đơn <b>{order.id}</b>
                    <div className="activity-time">
                      {order.date} · {order.court}
                    </div>
                  </div>
                  <div className="activity-amount">{money(order.total)}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default TongQuan;
