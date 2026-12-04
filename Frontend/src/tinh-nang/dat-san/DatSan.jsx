import { money } from "../../dung-chung/du-lieu";
import { Icon, Status } from "../../dung-chung/giao-dien";

function DatSan({
  courts: allCourts,
  selectedCourt,
  setCourt,
  date,
  setDate,
  selectedSlot,
  setSlot,
  onCreate,
}) {
  const court =
    allCourts.find((item) => item.id === selectedCourt) || allCourts[0];
  const times = [
    "06:00 – 07:30",
    "07:30 – 09:00",
    "09:00 – 10:30",
    "16:00 – 17:30",
    "17:30 – 19:00",
    "19:00 – 20:30",
  ];
  return (
    <div className="grid booking-layout">
      <section className="panel">
        <div className="filter-card">
          <div className="filter-grid">
            <div className="field">
              <label>Loại sân hoặc tên sân</label>
              <select
                className="select"
                value={selectedCourt}
                onChange={(event) => setCourt(Number(event.target.value))}
              >
                {allCourts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Ngày sử dụng</label>
              <input
                className="input"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
            <button className="btn btn-primary">Lọc sân</button>
          </div>
        </div>
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Danh sách sân</h2>
            <p className="panel-sub">
              {allCourts.length} sân · cập nhật trạng thái theo thời gian thực
            </p>
          </div>
          <Status tone="success">Đang nhận đặt</Status>
        </div>
        <div className="court-grid">
          {allCourts.map((item) => (
            <article className="court-card" key={item.id}>
              <div
                className="court-image"
                style={{
                  backgroundImage:
                    "linear-gradient(180deg,rgba(39,55,43,.1),rgba(39,55,43,.6)),url('" +
                    item.image +
                    "')",
                }}
              >
                <span className="badge">{item.sport}</span>
                <Status
                  tone={item.status.includes("Bảo trì") ? "pending" : "success"}
                >
                  {item.status.includes("Bảo trì") ? "Tạm ngưng" : "Còn trống"}
                </Status>
              </div>
              <div className="court-info">
                <h3>{item.name}</h3>
                <p>
                  {item.type} · ★ {item.rating}
                </p>
                <div className="court-foot">
                  <span className="price">
                    {money(item.price)} <small>/ khung giờ</small>
                  </span>
                  <button
                    className="tiny-btn"
                    onClick={() => setCourt(item.id)}
                  >
                    {selectedCourt === item.id ? "Đang chọn" : "Chọn sân"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <aside className="panel slot-panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Khung giờ còn trống</h2>
            <p className="panel-sub">
              Ngày {date.split("-").reverse().join("/")}
            </p>
          </div>
          <Icon name="calendar" />
        </div>
        <div className="selected-court">
          <h3>{court.name}</h3>
          <p>
            {court.type} · {money(court.price)} / khung giờ
          </p>
        </div>
        <div className="slot-group">
          <div className="slot-label">
            <span>Khung giờ trong ngày</span>
            <span style={{ color: "var(--mint)" }}>● Còn trống</span>
          </div>
          <div className="slot-grid">
            {times.map((time, index) => (
              <button
                key={time}
                className={
                  "slot " +
                  (index === 2 ? "booked" : "") +
                  (selectedSlot === time ? " selected" : "")
                }
                disabled={index === 2}
                onClick={() => setSlot(time)}
              >
                <strong>{time}</strong>
                <small>{index === 2 ? "Đã có người đặt" : "Còn trống"}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="selection-footer">
          <div className="selection-total">
            <span>Tạm tính</span>
            <strong>{selectedSlot ? money(court.price) : "—"}</strong>
          </div>
          <button
            className="btn btn-primary"
            disabled={!selectedSlot}
            onClick={onCreate}
          >
            Tiếp tục <Icon name="arrow" />
          </button>
        </div>
        <div className="notice">
          Giữ chỗ tối đa <b>15 phút</b>. Tiền cọc hiện tại là <b>30%</b> giá trị
          đơn.
        </div>
      </aside>
    </div>
  );
}

export default DatSan;
