import { money } from "../../dung-chung/du-lieu";
import { Icon, Status } from "../../dung-chung/giao-dien";

function paidAmount(payments = []) {
  return payments
    .filter((item) => ["SUCCESS", "RECONCILED"].includes(item.status))
    .reduce(
      (sum, item) =>
        sum +
        (item.payment_type === "REFUND"
          ? -Number(item.amount || 0)
          : Number(item.amount || 0)),
      0,
    );
}

function DashboardVaiTro({
  role,
  user,
  orders = [],
  payments = [],
  courts = [],
  accounts = [],
  maintenance = [],
  onNavigate = () => {},
}) {
  const manager = role === "manager";
  const pendingOrders = orders.filter(
    (order) => order.status === "Chờ xác nhận",
  );
  const activeCourts = courts.filter(
    (court) => court.status === "Đang hoạt động",
  ).length;
  const cards = manager
    ? [
        [
          "Đơn cần xử lý",
          pendingOrders.length,
          "orders",
          "calendar",
          "Chờ xác nhận trong ngày",
        ],
        [
          "Doanh thu tạm tính",
          money(paidAmount(payments)),
          "payments",
          "card",
          "Từ giao dịch thành công",
        ],
        [
          "Sân đang hoạt động",
          `${activeCourts}/${courts.length}`,
          "courts",
          "settings",
          "Theo trạng thái hiện tại",
        ],
        [
          "Lịch bảo trì chờ duyệt",
          maintenance.filter((item) => item.status === "PENDING").length,
          "courts",
          "calendar",
          "Cần kiểm tra",
        ],
      ]
    : [
        [
          "Tài khoản hoạt động",
          accounts.filter((account) => account.status === "ACTIVE").length,
          "accounts",
          "users",
          "Từ dữ liệu tài khoản",
        ],
        [
          "Sân trên hệ thống",
          courts.length,
          "courts",
          "settings",
          `${activeCourts} đang hoạt động`,
        ],
        [
          "Đơn trong hệ thống",
          orders.length,
          "orders",
          "calendar",
          "Tất cả trạng thái",
        ],
        [
          "Giá trị giao dịch",
          money(paidAmount(payments)),
          "payments",
          "card",
          "Đã trừ khoản hoàn",
        ],
      ];
  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {manager ? "Vận hành sân" : "Quản trị hệ thống"}
          </div>
          <h1>
            {manager
              ? `Xin chào ${user?.name || "nhân viên"}`
              : "Tổng quan hệ thống"}
          </h1>
          <p className="subtitle">
            {manager
              ? "Theo dõi tình trạng sân và xử lý các đơn đặt trong ngày."
              : "Theo dõi sức khỏe hoạt động và cấu hình chung của SanNha."}
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => onNavigate(manager ? "orders" : "reports")}
        >
          {manager ? "Xử lý đơn chờ" : "Xem báo cáo"}
        </button>
      </div>
      <div className="grid stat-grid dashboard-stat-grid">
        {cards.map(([label, value, target, icon, note]) => (
          <button
            className="stat-card stat-card-button"
            key={label}
            onClick={() => onNavigate(target)}
          >
            <div className="stat-top">
              <span className="stat-label">{label}</span>
              <span className="stat-icon mint-bg">
                <Icon name={icon} />
              </span>
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-note">
              <b>{note}</b>
            </div>
          </button>
        ))}
      </div>
      <div className="grid two-col dashboard-content-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">
                {manager ? "Đơn đặt sân mới" : "Hoạt động hệ thống"}
              </h2>
              <p className="panel-sub">
                Dữ liệu được lấy trực tiếp từ backend.
              </p>
            </div>
            <button
              className="link-btn"
              onClick={() => onNavigate(manager ? "orders" : "accounts")}
            >
              Xem tất cả
            </button>
          </div>
          <div className="activity-list">
            {orders.slice(0, 5).map((order) => (
              <div className="activity" key={order.id}>
                <div className="avatar">{manager ? "Đ" : "HT"}</div>
                <div className="activity-main">
                  <b>{order.id}</b> · {order.court}
                  <div className="activity-time">
                    {order.customer || "Khách hàng"} · {order.date} ·{" "}
                    {order.time}
                  </div>
                </div>
                <Status
                  tone={
                    order.status === "Hoàn thành"
                      ? "success"
                      : order.status === "Đã hủy"
                        ? "danger"
                        : "pending"
                  }
                >
                  {order.status}
                </Status>
              </div>
            ))}
            {!orders.length && (
              <div className="empty-state">Chưa có đơn đặt sân.</div>
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Cảnh báo vận hành</h2>
              <p className="panel-sub">Các mục cần được kiểm tra.</p>
            </div>
          </div>
          <div className="notification-list">
            {maintenance
              .filter((item) => item.status !== "REJECTED")
              .slice(0, 3)
              .map((item) => (
                <article className="notification-item" key={item.id}>
                  <span className="notification-dot pending" />
                  <div>
                    <strong>
                      Lịch bảo trì{" "}
                      {item.status === "PENDING" ? "chờ duyệt" : "đã duyệt"}
                    </strong>
                    <small>{item.reason || "Cần theo dõi lịch sân"}</small>
                  </div>
                </article>
              ))}
            {!maintenance.length && (
              <article className="notification-item">
                <span className="notification-dot success" />
                <div>
                  <strong>Không có cảnh báo mới</strong>
                  <small>Hệ thống đang hoạt động bình thường.</small>
                </div>
              </article>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardVaiTro;
