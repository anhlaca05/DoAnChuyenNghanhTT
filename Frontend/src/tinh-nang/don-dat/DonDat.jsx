import { useMemo, useState } from "react";
import { money } from "../../dung-chung/du-lieu";
import { Icon, Status } from "../../dung-chung/giao-dien";

function DonDat({
  orders = [],
  role = "customer",
  onAction = () => {},
  onReschedule = () => {},
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Tất cả trạng thái");
  const [editing, setEditing] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("18:00");
  const visibleOrders = useMemo(
    () =>
      orders.filter((order) => {
        const haystack =
          `${order.id} ${order.customer} ${order.court}`.toLowerCase();
        return (
          haystack.includes(query.toLowerCase()) &&
          (status === "Tất cả trạng thái" || order.status === status)
        );
      }),
    [orders, query, status],
  );
  const tone = (value) =>
    value === "Hoàn thành"
      ? "success"
      : ["Đã hủy", "Từ chối", "Hết hạn"].includes(value)
        ? "danger"
        : value === "Chờ cọc"
          ? "pending"
          : "info";
  return (
    <section className="panel">
      <div className="toolbar">
        <input
          className="input grow"
          placeholder="Tìm theo mã đơn, khách hàng, sân..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option>Tất cả trạng thái</option>
          <option>Chờ cọc</option>
          <option>Chờ xác nhận</option>
          <option>Đã xác nhận</option>
          <option>Hoàn thành</option>
          <option>Đã hủy</option>
          <option>Hết hạn</option>
        </select>
        <button className="btn btn-soft" type="button">
          <Icon name="download" /> Xuất danh sách
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Sân & thời gian</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {visibleOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <b>{order.id}</b>
                  <div className="cell-sub">Ngày chơi {order.date}</div>
                </td>
                <td>{order.customer || "Bạn"}</td>
                <td>
                  <b>{order.court}</b>
                  <div className="cell-sub">
                    {order.date} · {order.time}
                  </div>
                </td>
                <td>
                  {money(order.total)}
                  <div className="cell-sub">
                    {order.payment} · Cọc {money(order.deposit)}
                  </div>
                </td>
                <td>
                  <Status tone={tone(order.status)}>{order.status}</Status>
                </td>
                <td>
                  <div className="row-actions">
                    {role === "customer" && order.status === "Chờ cọc" && (
                      <button
                        className="tiny-btn"
                        onClick={() => onAction(order.id, "pay")}
                      >
                        Thanh toán cọc
                      </button>
                    )}
                    {role === "customer" && order.status === "Đã xác nhận" && (
                      <button
                        className="tiny-btn"
                        onClick={() => onAction(order.id, "payRemaining")}
                      >
                        Thanh toán đủ
                      </button>
                    )}
                    {role !== "customer" && order.status === "Chờ xác nhận" && (
                      <>
                        <button
                          className="tiny-btn"
                          onClick={() => onAction(order.id, "confirm")}
                        >
                          Xác nhận
                        </button>
                        <button
                          className="tiny-btn"
                          onClick={() => onAction(order.id, "reject")}
                        >
                          Từ chối
                        </button>
                      </>
                    )}
                    {role !== "customer" && order.status === "Đã xác nhận" && (
                      <button
                        className="tiny-btn"
                        onClick={() => onAction(order.id, "complete")}
                      >
                        Hoàn thành
                      </button>
                    )}
                    {role === "customer" &&
                      !["Hoàn thành", "Đã hủy", "Từ chối", "Hết hạn"].includes(
                        order.status,
                      ) && (
                        <button
                          className="tiny-btn"
                          onClick={() => {
                            setEditing(order.id);
                            setNewDate(
                              order.date?.includes("/")
                                ? order.date.split("/").reverse().join("-")
                                : order.date,
                            );
                            setNewTime(order.time?.split(" ")[0] || "18:00");
                          }}
                        >
                          Đổi lịch
                        </button>
                      )}
                    {!["Hoàn thành", "Đã hủy", "Từ chối", "Hết hạn"].includes(
                      order.status,
                    ) && (
                      <button
                        className="tiny-btn"
                        onClick={() => onAction(order.id, "cancel")}
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                  {editing === order.id && (
                    <div className="row-actions">
                      <input
                        className="input"
                        type="date"
                        value={newDate}
                        onChange={(event) => setNewDate(event.target.value)}
                      />
                      <input
                        className="input"
                        type="time"
                        value={newTime}
                        onChange={(event) => setNewTime(event.target.value)}
                      />
                      <button
                        className="tiny-btn"
                        onClick={() => {
                          onReschedule(order.id, {
                            courtId: order.courtId,
                            date: newDate,
                            time: newTime,
                          });
                          setEditing(null);
                        }}
                      >
                        Lưu lịch
                      </button>
                      <button
                        className="tiny-btn"
                        onClick={() => setEditing(null)}
                      >
                        Bỏ qua
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {!visibleOrders.length && (
              <tr>
                <td colSpan="6" className="empty-state">
                  Chưa có đơn phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default DonDat;
