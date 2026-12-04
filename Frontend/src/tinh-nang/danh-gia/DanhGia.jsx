import { useState } from "react";
import { Status } from "../../dung-chung/giao-dien";

function DanhGia({
  role = "customer",
  reviews = [],
  orders = [],
  onCreate = () => {},
  onReply = () => {},
  onNotify = () => {},
}) {
  const [selectedOrder, setSelectedOrder] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reply, setReply] = useState({});
  const completed = orders.filter((order) => order.status === "Hoàn thành");
  function submit(event) {
    event.preventDefault();
    const order =
      completed.find((item) => item.id === selectedOrder) || completed[0];
    if (!order)
      return onNotify(
        "Chưa có đơn đủ điều kiện",
        "Chỉ đơn đã hoàn thành và thanh toán đủ mới được đánh giá.",
        "warning",
      );
    onCreate({ bookingId: order.id, courtName: order.court, rating, comment });
    setComment("");
  }
  return (
    <div className="grid two-col">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Đánh giá gần đây</h2>
            <p className="panel-sub">
              Khách hàng đánh giá sau khi hoàn thành đơn
            </p>
          </div>
        </div>
        {role === "customer" && (
          <form className="review-form" onSubmit={submit}>
            <label>
              Đơn đã hoàn thành
              <select
                className="select"
                value={selectedOrder}
                onChange={(event) => setSelectedOrder(event.target.value)}
              >
                <option value="">Chọn đơn</option>
                {completed.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.court} · {order.date}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Điểm đánh giá{" "}
              <span className="stars">
                {"★".repeat(rating)}
                {"☆".repeat(5 - rating)}
              </span>
              <input
                type="range"
                min="1"
                max="5"
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
              />
            </label>
            <label>
              Nhận xét
              <textarea
                className="input"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Chia sẻ trải nghiệm của bạn..."
                required
              />
            </label>
            <button className="btn btn-primary" type="submit">
              Gửi đánh giá
            </button>
          </form>
        )}
        {reviews.map((review) => (
          <article
            className="review-card"
            key={review.id || `${review.author}-${review.date}`}
          >
            <div className="review-top">
              <div className="avatar">
                {(review.author || "KH").slice(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <b>{review.author || "Khách hàng"}</b>
                <small>
                  {review.courtName || review.court} · {review.date || ""}
                </small>
              </div>
              <div className="stars">
                {"★".repeat(Number(review.rating || 0))}
                {"☆".repeat(5 - Number(review.rating || 0))}
              </div>
            </div>
            <p className="review-text">{review.comment}</p>
            {review.reply ? (
              <div className="notice">
                <b>Phản hồi của sân:</b> {review.reply}
              </div>
            ) : (
              role !== "customer" && (
                <div className="row-actions">
                  <input
                    className="input grow"
                    placeholder="Viết phản hồi..."
                    value={reply[review.id] || ""}
                    onChange={(event) =>
                      setReply({ ...reply, [review.id]: event.target.value })
                    }
                  />
                  <button
                    className="tiny-btn"
                    onClick={() => onReply(review.id, reply[review.id] || "")}
                  >
                    Phản hồi
                  </button>
                </div>
              )
            )}
          </article>
        ))}
        {!reviews.length && (
          <div className="empty-state">Chưa có đánh giá nào.</div>
        )}
      </section>
      <section className="panel">
        <h2 className="panel-title">Chất lượng dịch vụ</h2>
        <strong style={{ fontSize: 43 }}>
          {reviews.length
            ? (
                reviews.reduce(
                  (sum, item) => sum + Number(item.rating || 0),
                  0,
                ) / reviews.length
              )
                .toFixed(1)
                .replace(".", ",")
            : "—"}
        </strong>
        <div className="stars" style={{ fontSize: 19 }}>
          ★★★★★
        </div>
        <div className="notice">
          Mỗi đơn hoàn thành chỉ được đánh giá một lần.
        </div>
        <Status tone="info">{reviews.length} đánh giá đã ghi nhận</Status>
      </section>
    </div>
  );
}

export default DanhGia;
