import { money } from "../../dung-chung/du-lieu";
import { Status } from "../../dung-chung/giao-dien";

const typeLabel = {
  DEPOSIT: "Thu tiền cọc",
  REMAINING: "Thanh toán phần còn lại",
  REFUND: "Hoàn tiền",
};

function ThanhToan({
  payments = [],
  role = "customer",
  onAction = () => {},
  onNotify = () => {},
}) {
  const successful = payments.filter((item) =>
    ["SUCCESS", "RECONCILED"].includes(item.status),
  );
  const collected = successful
    .filter((item) => item.payment_type !== "REFUND")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const refunded = successful
    .filter((item) => item.payment_type === "REFUND")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  return (
    <>
      <div className="grid metric-cards">
        <div className="metric-card">
          <span>Tổng thu thành công</span>
          <b>{money(collected)}</b>
          <div className="progress">
            <i style={{ width: "72%" }} />
          </div>
        </div>
        <div className="metric-card">
          <span>Tổng hoàn tiền</span>
          <b style={{ color: "var(--red)" }}>{money(refunded)}</b>
          <div className="progress">
            <i
              style={{
                width: refunded ? "24%" : "0%",
                background: "var(--red)",
              }}
            />
          </div>
        </div>
        <div className="metric-card">
          <span>Số giao dịch</span>
          <b style={{ color: "var(--blue)" }}>{payments.length}</b>
          <button
            className="link-btn"
            onClick={() =>
              onNotify(
                "Đối soát giao dịch",
                "Dữ liệu đang được lấy trực tiếp từ hệ thống.",
              )
            }
          >
            Cập nhật dữ liệu →
          </button>
        </div>
      </div>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Giao dịch gần đây</h2>
            <p className="panel-sub">
              Theo dõi tiền cọc, thanh toán phần còn lại và hoàn tiền
            </p>
          </div>
          {role !== "customer" && (
            <button
              className="btn btn-soft"
              onClick={() =>
                onNotify(
                  "Đối soát",
                  "Chọn từng giao dịch để đối soát hoặc hoàn tiền.",
                )
              }
            >
              Đối soát
            </button>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã giao dịch</th>
                <th>Đơn đặt</th>
                <th>Loại</th>
                <th>Số tiền</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => {
                const isRefund = payment.payment_type === "REFUND";
                const status =
                  payment.status === "RECONCILED"
                    ? "Đã đối soát"
                    : payment.status === "SUCCESS"
                      ? "Thành công"
                      : payment.status || "Chờ xử lý";
                return (
                  <tr key={payment.id}>
                    <td>
                      <b>{payment.id}</b>
                      <div className="cell-sub">
                        {payment.transaction_code || "Không có mã cổng"}
                      </div>
                    </td>
                    <td>{payment.booking_id || "—"}</td>
                    <td>
                      {typeLabel[payment.payment_type] ||
                        payment.payment_type ||
                        "Giao dịch"}
                    </td>
                    <td className="cell-title">
                      {money(Number(payment.amount || 0))}
                    </td>
                    <td>
                      <Status
                        tone={
                          isRefund
                            ? "info"
                            : status === "Thành công" ||
                                status === "Đã đối soát"
                              ? "success"
                              : "pending"
                        }
                      >
                        {status}
                      </Status>
                    </td>
                    <td>
                      <div className="row-actions">
                        {role !== "customer" &&
                          payment.status === "SUCCESS" &&
                          !isRefund && (
                            <>
                              <button
                                className="tiny-btn"
                                onClick={() =>
                                  onAction("reconcile", payment.id)
                                }
                              >
                                Đối soát
                              </button>
                              <button
                                className="tiny-btn"
                                onClick={() => onAction("refund", payment.id)}
                              >
                                Hoàn tiền
                              </button>
                            </>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!payments.length && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Chưa có giao dịch.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default ThanhToan;
