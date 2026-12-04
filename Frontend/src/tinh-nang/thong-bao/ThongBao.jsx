function ThongBao({ notifications = [], onRead = () => {} }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">Tài khoản</div>
          <h1>Thông báo</h1>
          <p className="subtitle">
            Các cập nhật liên quan đến đơn đặt sân và tài khoản của bạn.
          </p>
        </div>
        <button className="btn btn-outline" onClick={onRead}>
          Đánh dấu đã đọc
        </button>
      </div>
      <section className="panel notification-panel">
        <div className="notification-list">
          {notifications.map((item) => {
            const tone =
              item.tone ||
              (item.type === "WARNING"
                ? "pending"
                : item.type === "ERROR"
                  ? "danger"
                  : "success");
            return (
              <article
                className="notification-item"
                key={item.id || item.title}
              >
                <span className={"notification-dot " + tone} />
                <div>
                  <strong>
                    {item.title || item.message || "Thông báo mới"}
                  </strong>
                  <small>
                    {item.detail || item.message || item.created_at || ""}
                  </small>
                </div>
              </article>
            );
          })}
          {!notifications.length && (
            <div className="empty-state">Bạn chưa có thông báo mới.</div>
          )}
        </div>
      </section>
    </>
  );
}

export default ThongBao;
