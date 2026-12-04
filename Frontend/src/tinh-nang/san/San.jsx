import { useEffect, useState } from "react";
import { money } from "../../dung-chung/du-lieu";
import { Status } from "../../dung-chung/giao-dien";

const emptyCourt = {
  id: "",
  name: "",
  category: "Bóng đá",
  address: "",
  area: "",
  price: "",
};

function isActiveCourt(court) {
  return (
    court.status === "ACTIVE" ||
    String(court.status).toLowerCase().includes("hoạt động")
  );
}

function maintenanceTone(status) {
  if (status === "APPROVED") return "success";
  if (status === "REJECTED") return "danger";
  return "pending";
}

function maintenanceLabel(status) {
  if (status === "APPROVED") return "Đã duyệt";
  if (status === "REJECTED") return "Từ chối";
  return "Chờ duyệt";
}

function San({
  courts = [],
  maintenance = [],
  timeSlots = [],
  pricing = [],
  depositRate = 0,
  role = "manager",
  onNotify = () => {},
  onAction = () => {},
  onConfigAction = () => {},
}) {
  const [maintenanceForm, setMaintenanceForm] = useState({
    courtId: courts[0]?.id || "",
    reason: "",
    startAt: "",
    endAt: "",
  });
  const [slotForm, setSlotForm] = useState({
    id: "",
    startTime: "17:00",
    endTime: "18:00",
  });
  const [priceForm, setPriceForm] = useState({
    courtId: courts[0]?.id || "",
    timeSlotId: timeSlots[0]?.id || "",
    dayType: "ALL",
    price: "",
  });
  const [deposit, setDeposit] = useState(String(depositRate || ""));
  const [courtForm, setCourtForm] = useState(emptyCourt);
  const [showCourtForm, setShowCourtForm] = useState(false);

  useEffect(() => {
    if (depositRate !== undefined && depositRate !== null)
      setDeposit(String(depositRate || ""));
  }, [depositRate]);

  useEffect(() => {
    if (courts[0]?.id) {
      setMaintenanceForm((current) => ({
        ...current,
        courtId: current.courtId || courts[0].id,
      }));
      setPriceForm((current) => ({
        ...current,
        courtId: current.courtId || courts[0].id,
      }));
    }
    if (timeSlots[0]?.id)
      setPriceForm((current) => ({
        ...current,
        timeSlotId: current.timeSlotId || timeSlots[0].id,
      }));
  }, [courts, timeSlots]);

  function submitCourt(event) {
    event.preventDefault();
    if (
      !courtForm.id ||
      !courtForm.name ||
      !courtForm.category ||
      !courtForm.address ||
      !courtForm.area ||
      Number(courtForm.price) <= 0
    ) {
      onNotify(
        "Thiếu thông tin sân",
        "Vui lòng nhập đủ mã, tên, loại, khu vực, địa chỉ và giá thuê.",
        "warning",
      );
      return;
    }
    onConfigAction("createCourt", {
      ...courtForm,
      price: Number(courtForm.price),
    });
    setCourtForm(emptyCourt);
    setShowCourtForm(false);
  }

  function submitMaintenance(event) {
    event.preventDefault();
    if (
      !maintenanceForm.courtId ||
      !maintenanceForm.startAt ||
      !maintenanceForm.endAt
    ) {
      onNotify(
        "Thiếu thông tin",
        "Vui lòng nhập sân và thời gian bảo trì.",
        "warning",
      );
      return;
    }
    onAction("create", maintenanceForm);
    setMaintenanceForm((current) => ({
      ...current,
      reason: "",
      startAt: "",
      endAt: "",
    }));
  }

  function submitSlot(event) {
    event.preventDefault();
    onConfigAction("timeSlot", slotForm);
    setSlotForm((current) => ({ ...current, id: "" }));
  }

  function submitPrice(event) {
    event.preventDefault();
    if (
      !priceForm.courtId ||
      !priceForm.timeSlotId ||
      Number(priceForm.price) <= 0
    ) {
      onNotify(
        "Thiếu thông tin bảng giá",
        "Vui lòng chọn sân, khung giờ và nhập giá hợp lệ.",
        "warning",
      );
      return;
    }
    onConfigAction("pricing", { ...priceForm, price: Number(priceForm.price) });
    setPriceForm((current) => ({ ...current, price: "" }));
  }

  function editCourt(court) {
    onConfigAction("court", {
      id: court.id,
      body: {
        name: court.name,
        category: court.sport || court.category || "Thể thao",
        address: court.address || "",
        area: court.area || "",
        price: Number(court.price || 0),
        status: isActiveCourt(court) ? "INACTIVE" : "ACTIVE",
      },
    });
  }

  function changeCourtPrice(court) {
    const value = window.prompt(
      "Nhập giá thuê mới:",
      String(court.price || ""),
    );
    if (value === null || value.trim() === "" || Number(value) <= 0) return;
    onConfigAction("courtPrice", {
      id: court.id,
      body: { price: Number(value) },
    });
  }

  return (
    <>
      <div className="grid two-col">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Thông tin sân</h2>
              <p className="panel-sub">Danh sách sân và trạng thái hiện tại</p>
            </div>
            {(role === "manager" || role === "admin") && (
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => setShowCourtForm((current) => !current)}
              >
                {showCourtForm ? "Đóng form" : "+ Thêm sân"}
              </button>
            )}
          </div>

          {showCourtForm && (
            <form className="filter-card" onSubmit={submitCourt}>
              <label>
                Mã sân
                <input
                  className="form-control"
                  required
                  value={courtForm.id}
                  onChange={(event) =>
                    setCourtForm({
                      ...courtForm,
                      id: event.target.value.trim().toUpperCase(),
                    })
                  }
                  placeholder="SAN005"
                />
              </label>
              <label>
                Tên sân
                <input
                  className="form-control"
                  required
                  value={courtForm.name}
                  onChange={(event) =>
                    setCourtForm({ ...courtForm, name: event.target.value })
                  }
                  placeholder="Sân bóng đá 5 người"
                />
              </label>
              <label>
                Loại sân
                <select
                  className="select"
                  value={courtForm.category}
                  onChange={(event) =>
                    setCourtForm({ ...courtForm, category: event.target.value })
                  }
                >
                  <option>Bóng đá</option>
                  <option>Cầu lông</option>
                  <option>Tennis</option>
                  <option>Pickleball</option>
                  <option>Bóng chuyền</option>
                </select>
              </label>
              <label>
                Khu vực
                <input
                  className="form-control"
                  required
                  value={courtForm.area}
                  onChange={(event) =>
                    setCourtForm({ ...courtForm, area: event.target.value })
                  }
                  placeholder="Khu A"
                />
              </label>
              <label>
                Địa chỉ
                <input
                  className="form-control"
                  required
                  value={courtForm.address}
                  onChange={(event) =>
                    setCourtForm({ ...courtForm, address: event.target.value })
                  }
                  placeholder="12 Nguyễn Văn ..."
                />
              </label>
              <label>
                Giá thuê / giờ
                <input
                  className="form-control"
                  required
                  type="number"
                  min="1"
                  value={courtForm.price}
                  onChange={(event) =>
                    setCourtForm({ ...courtForm, price: event.target.value })
                  }
                  placeholder="300000"
                />
              </label>
              <button className="btn btn-primary" type="submit">
                Lưu sân mới
              </button>
            </form>
          )}

          {courts.map((court) => (
            <div className="court-management-row" key={court.id}>
              <div
                className="court-image"
                style={
                  court.image
                    ? { backgroundImage: `url('${court.image}')` }
                    : undefined
                }
              />
              <div className="court-management-main">
                <b>{court.name}</b>
                <span>
                  {court.type || court.sport} ·{" "}
                  {court.area || "Chưa có khu vực"}
                </span>
                <span>{money(court.price)} / giờ</span>
              </div>
              <Status
                tone={
                  String(court.status).includes("Bảo trì")
                    ? "pending"
                    : isActiveCourt(court)
                      ? "success"
                      : "danger"
                }
              >
                {court.status}
              </Status>
              <div className="row-actions">
                <button
                  className="tiny-btn"
                  type="button"
                  onClick={() => editCourt(court)}
                >
                  {isActiveCourt(court) ? "Tạm đóng" : "Mở sân"}
                </button>
                {role === "admin" && (
                  <button
                    className="tiny-btn"
                    type="button"
                    onClick={() => changeCourtPrice(court)}
                  >
                    Đổi giá
                  </button>
                )}
              </div>
            </div>
          ))}
          {!courts.length && <div className="empty-state">Chưa có sân.</div>}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Lịch bảo trì</h2>
              <p className="panel-sub">
                Đề xuất, duyệt và theo dõi thời gian khóa sân
              </p>
            </div>
          </div>

          {role === "manager" && (
            <form className="filter-card" onSubmit={submitMaintenance}>
              <label>
                Sân
                <select
                  className="select"
                  value={maintenanceForm.courtId}
                  onChange={(event) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      courtId: event.target.value,
                    })
                  }
                >
                  {courts.map((court) => (
                    <option key={court.id} value={court.id}>
                      {court.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Lý do
                <input
                  className="form-control"
                  value={maintenanceForm.reason}
                  onChange={(event) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      reason: event.target.value,
                    })
                  }
                  placeholder="Bảo dưỡng mặt sân"
                />
              </label>
              <label>
                Bắt đầu
                <input
                  className="form-control"
                  type="datetime-local"
                  required
                  value={maintenanceForm.startAt}
                  onChange={(event) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      startAt: event.target.value,
                    })
                  }
                />
              </label>
              <label>
                Kết thúc
                <input
                  className="form-control"
                  type="datetime-local"
                  required
                  value={maintenanceForm.endAt}
                  onChange={(event) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      endAt: event.target.value,
                    })
                  }
                />
              </label>
              <button className="btn btn-primary" type="submit">
                Gửi đề xuất
              </button>
            </form>
          )}

          <div className="maintenance-list">
            {maintenance.map((item) => {
              const status = item.status || "PENDING";
              const court = courts.find(
                (entry) =>
                  String(entry.id) === String(item.court_id || item.courtId),
              );
              return (
                <article className="maintenance-card" key={item.id}>
                  <div>
                    <b>
                      {court?.name ||
                        item.court_name ||
                        `Sân #${item.court_id || item.courtId}`}
                    </b>
                    <span>
                      {item.start_at || item.startAt} –{" "}
                      {item.end_at || item.endAt}
                    </span>
                    <small>{item.reason || "Không có lý do"}</small>
                  </div>
                  {role === "admin" && status === "PENDING" ? (
                    <div className="row-actions">
                      <button
                        className="tiny-btn"
                        type="button"
                        onClick={() =>
                          onAction("approve", {
                            id: item.id,
                            status: "APPROVED",
                          })
                        }
                      >
                        Duyệt
                      </button>
                      <button
                        className="tiny-btn"
                        type="button"
                        onClick={() =>
                          onAction("approve", {
                            id: item.id,
                            status: "REJECTED",
                          })
                        }
                      >
                        Từ chối
                      </button>
                    </div>
                  ) : (
                    <Status tone={maintenanceTone(status)}>
                      {maintenanceLabel(status)}
                    </Status>
                  )}
                </article>
              );
            })}
            {!maintenance.length && (
              <div className="empty-state">Chưa có đề xuất bảo trì.</div>
            )}
          </div>
        </section>
      </div>

      <div className="grid two-col" style={{ marginTop: 18 }}>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Khung giờ</h2>
              <p className="panel-sub">
                Khung giờ được dùng khi tra cứu và đặt sân
              </p>
            </div>
          </div>
          {(role === "manager" || role === "admin") && (
            <form className="toolbar" onSubmit={submitSlot}>
              <input
                className="input"
                placeholder="Mã khung giờ"
                required
                value={slotForm.id}
                onChange={(event) =>
                  setSlotForm({ ...slotForm, id: event.target.value.trim() })
                }
              />
              <input
                className="input"
                type="time"
                required
                value={slotForm.startTime}
                onChange={(event) =>
                  setSlotForm({ ...slotForm, startTime: event.target.value })
                }
              />
              <input
                className="input"
                type="time"
                required
                value={slotForm.endTime}
                onChange={(event) =>
                  setSlotForm({ ...slotForm, endTime: event.target.value })
                }
              />
              <button className="btn btn-primary" type="submit">
                Thêm khung giờ
              </button>
            </form>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Bắt đầu</th>
                  <th>Kết thúc</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((slot) => (
                  <tr key={slot.id}>
                    <td>{slot.id}</td>
                    <td>{slot.start_time || slot.startTime}</td>
                    <td>{slot.end_time || slot.endTime}</td>
                    <td>
                      {slot.status === "ACTIVE"
                        ? "Đang hoạt động"
                        : "Tạm ngưng"}
                    </td>
                  </tr>
                ))}
                {!timeSlots.length && (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      Chưa có khung giờ.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Bảng giá và tiền cọc</h2>
              <p className="panel-sub">Giá được chốt tại thời điểm tạo đơn.</p>
            </div>
          </div>
          {role === "admin" && (
            <form
              className="toolbar"
              onSubmit={(event) => {
                event.preventDefault();
                onConfigAction("deposit", { rate: Number(deposit) });
              }}
            >
              <label>
                Tỷ lệ cọc (%)
                <input
                  className="input"
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={deposit}
                  onChange={(event) => setDeposit(event.target.value)}
                />
              </label>
              <button className="btn btn-primary" type="submit">
                Lưu tỷ lệ cọc
              </button>
            </form>
          )}
          {(role === "manager" || role === "admin") && (
            <form className="filter-card" onSubmit={submitPrice}>
              <label>
                Sân
                <select
                  className="select"
                  required
                  value={priceForm.courtId}
                  onChange={(event) =>
                    setPriceForm({ ...priceForm, courtId: event.target.value })
                  }
                >
                  {courts.map((court) => (
                    <option key={court.id} value={court.id}>
                      {court.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Khung giờ
                <select
                  className="select"
                  required
                  value={priceForm.timeSlotId}
                  onChange={(event) =>
                    setPriceForm({
                      ...priceForm,
                      timeSlotId: event.target.value,
                    })
                  }
                >
                  {timeSlots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.start_time || slot.startTime} –{" "}
                      {slot.end_time || slot.endTime}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Loại ngày
                <select
                  className="select"
                  value={priceForm.dayType}
                  onChange={(event) =>
                    setPriceForm({ ...priceForm, dayType: event.target.value })
                  }
                >
                  <option value="ALL">Tất cả ngày</option>
                  <option value="WEEKDAY">Ngày thường</option>
                  <option value="WEEKEND">Cuối tuần</option>
                </select>
              </label>
              <label>
                Giá
                <input
                  className="form-control"
                  type="number"
                  min="1"
                  required
                  value={priceForm.price}
                  onChange={(event) =>
                    setPriceForm({ ...priceForm, price: event.target.value })
                  }
                />
              </label>
              <button className="btn btn-primary" type="submit">
                Tạo đề xuất giá
              </button>
            </form>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sân</th>
                  <th>Khung giờ</th>
                  <th>Loại ngày</th>
                  <th>Giá</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pricing.map((item) => (
                  <tr key={item.id}>
                    <td>{item.court_id}</td>
                    <td>{item.time_slot_id}</td>
                    <td>{item.day_type}</td>
                    <td>{money(Number(item.price || 0))}</td>
                    <td>{item.status}</td>
                    <td>
                      {item.status === "PENDING" && (
                        <button
                          className="tiny-btn"
                          type="button"
                          onClick={() =>
                            onConfigAction("approvePricing", { id: item.id })
                          }
                        >
                          Duyệt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!pricing.length && (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      Chưa có bảng giá chi tiết.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="cell-sub">Tỷ lệ cọc hiện tại: {depositRate || "—"}%</p>
        </section>
      </div>
    </>
  );
}

export default San;
