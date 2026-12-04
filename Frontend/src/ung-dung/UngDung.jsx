import { useEffect, useMemo, useState } from "react";
import { courts as fallbackCourts, money } from "../dung-chung/du-lieu";
import { Icon } from "../dung-chung/giao-dien";
import {
  apiAccountData,
  apiAdminAccounts,
  apiAdminCreateAccount,
  apiAdminAccountRole,
  apiAdminAccountStatus,
  apiAdminResetPassword,
  apiApproveMaintenance,
  apiBookingAction,
  apiChangePassword,
  apiCourtAvailability,
  apiCreateBooking,
  apiCreateMaintenance,
  apiCreateReview,
  apiCustomerPayments,
  apiForgotPassword,
  apiLogin,
  apiLogout,
  apiSearchCourts,
  apiCreateCourt,
  apiManagerApprovePricing,
  apiManagerCreatePricing,
  apiManagerCreateTimeSlot,
  apiManagerDeposit,
  apiManagerPricing,
  apiManagerReport,
  apiManagerResolveMaintenance,
  apiManagerTimeSlots,
  apiManagerUpdateDeposit,
  apiManagerUpdateTimeSlot,
  apiMarkNotificationsRead,
  apiNotifications,
  apiPublicData,
  apiRegister,
  apiReplyReview,
  apiRescheduleBooking,
  apiSession,
  apiStaffBookingAction,
  apiStaffBookings,
  apiStaffCustomers,
  apiStaffMaintenance,
  apiStaffPayments,
  apiStaffReconcilePayment,
  apiStaffRefundPayment,
  apiStaffReviews,
  apiUpdateCourt,
  apiUpdateCourtPrice,
  apiUpdateProfile,
  clearSession,
  getToken,
  normalizeBooking,
  normalizeCourt,
  saveSession,
  storedAccount,
  toIsoDate,
} from "../dung-chung/api";
import DonDat from "../tinh-nang/don-dat/DonDat";
import ThanhToan from "../tinh-nang/thanh-toan/ThanhToan";
import San from "../tinh-nang/san/San";
import BaoCao from "../tinh-nang/bao-cao/BaoCao";
import DanhGia from "../tinh-nang/danh-gia/DanhGia";
import TaiKhoan from "../tinh-nang/tai-khoan/TaiKhoan";
import HoSo from "../tinh-nang/ho-so/HoSo";
import TongQuan from "../tinh-nang/tong-quan/TongQuan";
import DashboardVaiTro from "../tinh-nang/tong-quan/DashboardVaiTro";
import ThongBao from "../tinh-nang/thong-bao/ThongBao";

const roleLabels = {
  customer: "Khách hàng",
  manager: "Nhân viên quản lý sân",
  admin: "Quản trị viên",
};
const roleUsers = {
  customer: { name: "Nguyễn An", initials: "K", role: "customer" },
  manager: { name: "Trần Minh", initials: "N", role: "manager" },
  admin: { name: "Lê Hoàng", initials: "Q", role: "admin" },
};
const navigation = {
  customer: [
    { id: "home", label: "Trang chủ", icon: "home" },
    { id: "booking", label: "Tra cứu sân và lịch trống", icon: "search" },
    { id: "request", label: "Đặt sân", icon: "calendar" },
    { id: "orders", label: "Đơn đặt sân", icon: "calendar" },
    { id: "payments", label: "Thanh toán và tiền cọc", icon: "card" },
    { id: "reviews", label: "Đánh giá và phản hồi", icon: "star" },
    { id: "notifications", label: "Thông báo", icon: "bell" },
    { id: "profile", label: "Hồ sơ cá nhân", icon: "user" },
  ],
  manager: [
    { id: "dashboard", label: "Trang chủ", icon: "home" },
    { id: "booking", label: "Tra cứu sân và lịch trống", icon: "search" },
    { id: "orders", label: "Đơn đặt sân", icon: "calendar" },
    { id: "courts", label: "Sân, bảng giá và bảo trì", icon: "settings" },
    { id: "reports", label: "Thống kê và báo cáo", icon: "chart" },
    { id: "reviews", label: "Đánh giá và phản hồi", icon: "star" },
    { id: "notifications", label: "Thông báo", icon: "bell" },
    { id: "profile", label: "Hồ sơ cá nhân", icon: "user" },
  ],
  admin: [
    { id: "dashboard", label: "Trang chủ", icon: "home" },
    { id: "accounts", label: "Tài khoản và phân quyền", icon: "users" },
    { id: "payments", label: "Thanh toán và tiền cọc", icon: "card" },
    { id: "courts", label: "Sân, bảng giá và bảo trì", icon: "settings" },
    { id: "reports", label: "Thống kê và báo cáo", icon: "chart" },
    { id: "notifications", label: "Thông báo", icon: "bell" },
    { id: "profile", label: "Hồ sơ cá nhân", icon: "user" },
  ],
};

function LoginPage({
  onLogin,
  onRegister,
  onForgot,
  error,
  startMode = "login",
  onBack,
}) {
  const [mode, setMode] = useState(startMode);
  const [role, setRole] = useState("customer");
  const [identity, setIdentity] = useState("user1@sanvui.vn");
  const [password, setPassword] = useState("User123@");
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
  });
  const [message, setMessage] = useState("");
  const [resetCode, setResetCode] = useState("");
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";
  const title = isRegister
    ? "Đăng ký tài khoản"
    : isForgot
      ? "Khôi phục mật khẩu"
      : "Đăng nhập";
  async function submit(event) {
    event.preventDefault();
    try {
      if (isRegister) {
        await onRegister({ ...form, password });
        setMessage("Đăng ký thành công.");
        return;
      }
      if (isForgot) {
        const result = await onForgot(identity);
        setMessage(result?.message || "Mã khôi phục đã được gửi qua email.");
        if (result?.demoCode) setResetCode(result.demoCode);
        return;
      }
      await onLogin(role, identity, password);
    } catch (exception) {
      setMessage(exception.message);
    }
  }
  function demo() {
    const demo = {
      customer: ["user1@sanvui.vn", "User123@"],
      manager: ["manager@sanvui.vn", "User123@"],
      admin: ["admin@sanvui.vn", "Admin123@"],
    }[role];
    setIdentity(demo[0]);
    setPassword(demo[1]);
    onLogin(role, demo[0], demo[1]).catch((exception) =>
      setMessage(exception.message),
    );
  }
  return (
    <div className="sportbook-auth">
      <header className="sportbook-auth-header">
        <strong>SanNha</strong>
        <div className="sportbook-auth-header-actions">
          {onBack && (
            <button type="button" onClick={onBack}>
              Trang chủ
            </button>
          )}
          <button type="button">Hỗ trợ</button>
        </div>
      </header>
      <main className="sportbook-auth-main">
        <section className="sportbook-auth-intro">
          <h1>
            Đặt sân dễ dàng,
            <br />
            chơi vui mỗi ngày.
          </h1>
          <p>
            Tra cứu lịch trống, giữ chỗ và theo dõi
            <br />
            đơn đặt sân trên một nền tảng.
          </p>
          <div className="sportbook-role-tabs">
            {Object.entries(roleLabels).map(([key, label]) => (
              <button
                type="button"
                key={key}
                className={role === key ? "active" : ""}
                onClick={() => setRole(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
        <form className="sportbook-login-card" onSubmit={submit}>
          <h2>{title}</h2>
          <p>Sử dụng tài khoản để tiếp tục</p>
          {isRegister ? (
            <>
              <label>
                Họ và tên
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
              </label>
              <label>
                Tên đăng nhập
                <input
                  required
                  value={form.username}
                  onChange={(event) =>
                    setForm({ ...form, username: event.target.value })
                  }
                />
              </label>
              <label>
                Email
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                />
              </label>
              <label>
                Số điện thoại
                <input
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                />
              </label>
            </>
          ) : (
            <label>
              Email hoặc tên đăng nhập
              <input
                required
                value={identity}
                onChange={(event) => setIdentity(event.target.value)}
              />
            </label>
          )}
          {!isForgot && (
            <label>
              Mật khẩu
              <input
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          )}
          {isForgot && (
            <>
              <button
                type="button"
                className="sportbook-forgot"
                onClick={() => setMode("login")}
              >
                Quay lại đăng nhập
              </button>
              {resetCode && (
                <small className="sportbook-reset-code">
                  Mã local: {resetCode}
                </small>
              )}
            </>
          )}
          <button className="sportbook-primary-button" type="submit">
            {isRegister
              ? "Đăng ký"
              : isForgot
                ? "Gửi mã khôi phục"
                : "Đăng nhập"}
          </button>
          {!isRegister && !isForgot && (
            <button
              type="button"
              className="sportbook-forgot"
              onClick={() => {
                setMode("forgot");
                setMessage("");
              }}
            >
              Quên mật khẩu?
            </button>
          )}
          {message && <div className="sportbook-form-message">{message}</div>}
          {error && <div className="sportbook-form-message">{error}</div>}
          <div className="sportbook-login-or">Hoặc</div>
          <div className="sportbook-login-actions">
            {isRegister ? (
              <button type="button" onClick={() => setMode("login")}>
                Đăng nhập
              </button>
            ) : (
              <button type="button" onClick={() => setMode("register")}>
                Đăng ký
              </button>
            )}
            <button type="button" onClick={demo}>
              Đăng nhập demo
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function PublicHomePage({ courtList, onLogin, onRegister, onBook, onSearch }) {
  return (
    <div className="sportbook-public-home">
      <header className="sportbook-public-header">
        <div className="sportbook-public-brand">
          <strong>SanNha</strong>
          <span>Đặt sân thể thao dễ dàng</span>
        </div>
        <div className="sportbook-public-actions">
          <button
            type="button"
            className="sportbook-public-link"
            onClick={onLogin}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            className="sportbook-primary-button"
            onClick={onRegister}
          >
            Đăng ký
          </button>
        </div>
      </header>
      <main>
        <section className="sportbook-public-hero">
          <div>
            <span className="sportbook-public-eyebrow">
              NỀN TẢNG ĐẶT SÂN THỂ THAO
            </span>
            <h1>
              Đặt sân nhanh,
              <br />
              <em>chơi vui mỗi ngày.</em>
            </h1>
            <p>
              Tra cứu lịch trống, chọn khung giờ phù hợp và quản lý đơn đặt sân
              trên một nền tảng.
            </p>
            <div className="sportbook-public-hero-actions">
              <button
                type="button"
                className="sportbook-primary-button"
                onClick={onBook}
              >
                Tìm sân và đặt sân
              </button>
              <button
                type="button"
                className="sportbook-soft-button"
                onClick={onRegister}
              >
                Tạo tài khoản miễn phí
              </button>
            </div>
          </div>
          <div className="sportbook-public-hero-card">
            <span>HÔM NAY</span>
            <strong>{courtList.length || 0} sân đang trên hệ thống</strong>
            <small>Giá và lịch trống được cập nhật trực tiếp từ backend.</small>
            <div className="sportbook-public-orbit">
              <b>✓</b>
              <b>⌁</b>
              <b>★</b>
            </div>
          </div>
        </section>
        <section className="sportbook-public-search">
          <div>
            <strong>Tìm sân phù hợp với bạn</strong>
            <span>Chọn ngày, loại sân và khung giờ để bắt đầu.</span>
          </div>
          <button
            type="button"
            className="sportbook-primary-button"
            onClick={onBook}
          >
            Tra cứu ngay
          </button>
        </section>
        <SearchPage courtList={courtList} onBook={onBook} onSearch={onSearch} />
      </main>
      <footer className="sportbook-public-footer">
        <span>SanNha · Đặt sân thể thao tiện lợi</span>
        <span>Hỗ trợ · Chính sách đặt sân</span>
      </footer>
    </div>
  );
}

function SearchPage({ courtList, onBook, onRequest, onSearch }) {
  const [category, setCategory] = useState("Tất cả loại sân");
  const [date, setDate] = useState("20/12/2026");
  const [time, setTime] = useState("17:00 – 18:00");
  const filtered =
    category === "Tất cả loại sân"
      ? courtList
      : courtList.filter((court) =>
          `${court.sport} ${court.type}`
            .toLowerCase()
            .includes(category.toLowerCase()),
        );
  return (
    <section className="sportbook-page">
      <div className="sportbook-filter-card">
        <label>
          Ngày sử dụng
          <input
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label>
          Loại sân
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option>Tất cả loại sân</option>
            <option>Bóng đá</option>
            <option>Cầu lông</option>
            <option>Tennis</option>
            <option>Pickleball</option>
          </select>
        </label>
        <label>
          Khung giờ
          <select
            value={time}
            onChange={(event) => setTime(event.target.value)}
          >
            <option>17:00 – 18:00</option>
            <option>18:00 – 19:00</option>
            <option>19:00 – 20:00</option>
          </select>
        </label>
        <button
          className="sportbook-primary-button"
          onClick={() =>
            onSearch?.({
              date: toIsoDate(date),
              category: category === "Tất cả loại sân" ? "" : category,
              time: time.split(" ")[0],
            })
          }
        >
          Tìm kiếm
        </button>
      </div>
      <div className="sportbook-section-heading">
        <div>
          <h2>Danh sách sân</h2>
          <p>{filtered.length} sân · dữ liệu cập nhật từ hệ thống</p>
        </div>
      </div>
      <div className="sportbook-court-grid">
        {filtered.map((court, index) => {
          const unavailable =
            court.status.includes("Bảo trì") ||
            court.status.includes("Tạm đóng");
          return (
            <article className="sportbook-court-card" key={court.id}>
              <div
                className="sportbook-court-placeholder"
                style={
                  court.image
                    ? {
                        backgroundImage: `linear-gradient(rgba(233,241,223,.35),rgba(233,241,223,.8)),url('${court.image}')`,
                        backgroundSize: "cover",
                      }
                    : undefined
                }
              >
                <span>{court.initials || "SÂN"}</span>
              </div>
              <div className="sportbook-court-copy">
                <h3>{court.name}</h3>
                <p>
                  {court.area || `Khu ${String.fromCharCode(65 + index)}`} ·{" "}
                  {time}
                </p>
                <strong>{money(court.price)} đ</strong>
              </div>
              <div className="sportbook-court-action">
                <span className={unavailable ? "is-maintenance" : "is-open"}>
                  {court.status.includes("Bảo trì")
                    ? "Bảo trì"
                    : court.status.includes("Tạm đóng")
                      ? "Tạm đóng"
                      : "Còn trống"}
                </span>
                {unavailable ? (
                  <button className="sportbook-soft-button" type="button">
                    Xem chi tiết
                  </button>
                ) : (
                  <button
                    className="sportbook-primary-button"
                    type="button"
                    onClick={() => onBook(court.id, date, time.split(" ")[0])}
                  >
                    Đặt sân
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function slotEnd(time) {
  const [hour, minute] = String(time).split(":").map(Number);
  return `${String((hour + 1) % 24).padStart(2, "0")}:${String(minute || 0).padStart(2, "0")}`;
}

function BookingRequestPage({
  courtList,
  selectedCourt,
  setCourt,
  date,
  setDate,
  selectedSlot,
  setSlot,
  onCreate,
  onBack,
}) {
  const court =
    courtList.find((item) => String(item.id) === String(selectedCourt)) ||
    courtList[0] ||
    fallbackCourts[0];
  const [availability, setAvailability] = useState([]);
  useEffect(() => {
    let cancelled = false;
    if (!court?.id || !date) return undefined;
    apiCourtAvailability(court.id, toIsoDate(date))
      .then((result) => {
        if (!cancelled) setAvailability(result.slots || []);
      })
      .catch(() => {
        if (!cancelled) setAvailability([]);
      });
    return () => {
      cancelled = true;
    };
  }, [court?.id, date]);
  const slots = availability.length
    ? availability.map((item) => ({
        value: item.time,
        label: `${item.time} – ${slotEnd(item.time)}`,
        status: item.status,
        price: item.price,
      }))
    : (court?.slots || ["17:00", "18:00", "19:00"]).map((item) => ({
        value: item,
        label: `${item} – ${slotEnd(item)}`,
        status: "AVAILABLE",
        price: court?.price || 0,
      }));
  const chosenSlot = slots.find((slot) => slot.value === selectedSlot);
  return (
    <section className="sportbook-page">
      <div className="sportbook-section-heading">
        <div>
          <h2>Tạo yêu cầu đặt sân</h2>
          <p>Xác nhận thông tin trước khi tạo đơn</p>
        </div>
      </div>
      <div className="sportbook-booking-grid">
        <section className="sportbook-card">
          <h3>Thông tin đặt sân</h3>
          <p className="sportbook-muted">Giá được chốt tại thời điểm tạo đơn</p>
          <div className="sportbook-form-grid">
            <label>
              Sân
              <select
                value={selectedCourt}
                onChange={(event) => {
                  setCourt(event.target.value);
                  setSlot("");
                }}
              >
                {courtList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ngày sử dụng
              <input
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setSlot("");
                }}
              />
            </label>
            <label>
              Khung giờ
              <select
                value={selectedSlot}
                onChange={(event) => setSlot(event.target.value)}
              >
                <option value="">Chọn khung giờ</option>
                {slots.map((slot) => (
                  <option
                    key={slot.value}
                    value={slot.value}
                    disabled={slot.status !== "AVAILABLE"}
                  >
                    {slot.label} ·{" "}
                    {slot.status === "AVAILABLE"
                      ? "Còn trống"
                      : slot.status === "MAINTENANCE"
                        ? "Bảo trì"
                        : slot.status === "BOOKED"
                          ? "Đã đặt"
                          : "Không khả dụng"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Loại ngày
              <input value="Ngày thường" readOnly />
            </label>
          </div>
          <label className="sportbook-note-field">
            Ghi chú cho sân
            <textarea placeholder="Không có yêu cầu đặc biệt" />
          </label>
          <div className="sportbook-policy">
            <strong>Chính sách đặt sân</strong>
            <p>Đơn được giữ chỗ tối đa 15 phút sau khi tạo.</p>
            <p>Khách hàng cần thanh toán tiền cọc trong thời gian này.</p>
          </div>
          <div className="sportbook-form-actions">
            <button
              className="sportbook-primary-button"
              disabled={!selectedSlot || chosenSlot?.status !== "AVAILABLE"}
              onClick={() =>
                onCreate({
                  courtId: court?.id,
                  date: toIsoDate(date),
                  time: selectedSlot,
                })
              }
            >
              Tạo đơn Chờ cọc
            </button>
            <button className="sportbook-soft-button" onClick={onBack}>
              Quay lại
            </button>
          </div>
        </section>
        <aside className="sportbook-card sportbook-summary">
          <h3>Tóm tắt đơn</h3>
          <h4>{court?.name}</h4>
          <p>
            {date} · {chosenSlot?.label || "Chọn khung giờ"}
          </p>
          <hr />
          <div>
            <span>Tổng tiền thuê sân</span>
            <strong>{money(chosenSlot?.price || court?.price || 0)} đ</strong>
          </div>
          <div>
            <span>Tỷ lệ đặt cọc</span>
            <strong>Đang lấy từ hệ thống</strong>
          </div>
          <div className="summary-total">
            <span>Tiền cọc cần thanh toán</span>
            <strong>Được tính khi tạo đơn</strong>
          </div>
          <div className="sportbook-hold">
            Hạn giữ chỗ<strong>15 phút sau khi tạo đơn</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}

function AppContent({
  role,
  view,
  setView,
  user,
  orders,
  courts,
  payments,
  reviews,
  notifications,
  accounts,
  maintenance,
  timeSlots,
  pricing,
  depositRate,
  onReload,
  onReadNotifications,
  onNotify,
  onBookAction,
  onPaymentAction,
  onReschedule,
  onCreateBooking,
  onCreateReview,
  onReplyReview,
  onProfile,
  onChangePassword,
  onAccountAction,
  onMaintenanceAction,
  onConfigAction,
  onReport,
  onSearch,
  selectedCourt,
  setSelectedCourt,
  date,
  setDate,
  selectedSlot,
  setSelectedSlot,
  onBook,
}) {
  if (view === "home" || view === "booking")
    return (
      <SearchPage
        courtList={courts}
        onBook={onBook}
        onSearch={onSearch}
        onRequest={(id) => {
          setSelectedCourt(id);
          setView("request");
        }}
      />
    );
  if (view === "request")
    return (
      <BookingRequestPage
        courtList={courts}
        selectedCourt={selectedCourt}
        setCourt={setSelectedCourt}
        date={date}
        setDate={setDate}
        selectedSlot={selectedSlot}
        setSlot={setSelectedSlot}
        onCreate={onCreateBooking}
        onBack={() => setView("booking")}
      />
    );
  if (view === "orders")
    return (
      <DonDat
        orders={orders}
        role={role === "customer" ? "customer" : "manager"}
        onAction={onBookAction}
        onReschedule={onReschedule}
      />
    );
  if (view === "payments")
    return (
      <ThanhToan
        payments={payments}
        role={role}
        onAction={onPaymentAction}
        onNotify={onNotify}
      />
    );
  if (view === "courts")
    return (
      <San
        courts={courts}
        maintenance={maintenance}
        timeSlots={timeSlots}
        pricing={pricing}
        depositRate={depositRate}
        role={role}
        onNotify={onNotify}
        onAction={onMaintenanceAction}
        onConfigAction={onConfigAction}
      />
    );
  if (view === "reports") return <BaoCao orders={orders} onReport={onReport} />;
  if (view === "reviews")
    return (
      <DanhGia
        role={role}
        reviews={reviews}
        orders={orders}
        onCreate={onCreateReview}
        onReply={onReplyReview}
        onNotify={onNotify}
      />
    );
  if (view === "accounts")
    return (
      <TaiKhoan
        accounts={accounts}
        onAction={onAccountAction}
        onNotify={onNotify}
      />
    );
  if (view === "notifications")
    return (
      <ThongBao notifications={notifications} onRead={onReadNotifications} />
    );
  if (view === "profile")
    return (
      <HoSo
        user={user}
        onProfile={onProfile}
        onChangePassword={onChangePassword}
        onNotify={onNotify}
      />
    );
  if (view === "dashboard" && role !== "customer")
    return (
      <DashboardVaiTro
        role={role}
        user={user}
        orders={orders}
        payments={payments}
        courts={courts}
        accounts={accounts}
        maintenance={maintenance}
        onNavigate={setView}
      />
    );
  return (
    <TongQuan
      user={user}
      orders={orders}
      courts={courts}
      onExplore={() => setView(role === "customer" ? "booking" : "orders")}
      onOrders={() => setView("orders")}
      onBook={onBook}
    />
  );
}

function UngDung() {
  const stored = storedAccount();
  const [authenticated, setAuthenticated] = useState(
    Boolean(getToken() && stored),
  );
  const [role, setRole] = useState(stored?.role || "customer");
  const [user, setUser] = useState(
    stored
      ? { ...stored, initials: stored.name?.slice(0, 1) || "K" }
      : roleUsers.customer,
  );
  const [view, setView] = useState(
    stored?.role === "customer" ? "home" : "dashboard",
  );
  const [courts, setCourts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [depositRate, setDepositRate] = useState(0);
  const [selectedCourt, setSelectedCourt] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [date, setDate] = useState("20/12/2026");
  const [notice, setNotice] = useState(null);
  const [loginError, setLoginError] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const currentNavigation = useMemo(
    () => navigation[role] || navigation.customer,
    [role],
  );
  const pageTitle =
    currentNavigation.find((item) => item.id === view)?.label ||
    (view === "request" ? "Đặt sân" : "Trang chủ");
  const pageSubtitle =
    role === "customer"
      ? "Chọn ngày, loại sân và khung giờ phù hợp"
      : role === "manager"
        ? "Xác nhận, từ chối, đổi lịch hoặc hoàn thành đơn"
        : "Theo dõi và quản lý hoạt động của hệ thống";

  function onNotify(title, message, tone = "success") {
    setNotice({ title, message, tone });
    window.setTimeout(() => setNotice(null), 3000);
  }
  async function loadData(activeRole = role) {
    const publicResult = await apiPublicData();
    setCourts((publicResult.courts || []).map(normalizeCourt));
    setReviews(publicResult.reviews || []);
    if (activeRole === "manager") {
      const [
        bookingData,
        paymentData,
        reviewData,
        maintenanceData,
        customerData,
        slotData,
        pricingData,
        depositData,
      ] = await Promise.all([
        apiStaffBookings(),
        apiStaffPayments(),
        apiStaffReviews(),
        apiStaffMaintenance(),
        apiStaffCustomers(),
        apiManagerTimeSlots(),
        apiManagerPricing(),
        apiManagerDeposit(),
      ]);
      setOrders((bookingData.bookings || []).map(normalizeBooking));
      setPayments(paymentData.payments || []);
      setReviews(reviewData.reviews || []);
      setMaintenance(maintenanceData.maintenance || []);
      setCustomers(customerData.customers || []);
      setTimeSlots(slotData.timeSlots || []);
      setPricing(pricingData.pricing || []);
      setDepositRate(Number(depositData.currentRate || 0));
    } else {
      const data = await apiAccountData();
      setOrders((data.bookings || []).map(normalizeBooking));
      setReviews(data.reviews || publicResult.reviews || []);
      if (activeRole === "admin") {
        const [
          paymentData,
          accountData,
          maintenanceData,
          customerData,
          slotData,
          pricingData,
          depositData,
        ] = await Promise.all([
          apiStaffPayments(),
          apiAdminAccounts(),
          apiStaffMaintenance(),
          apiStaffCustomers(),
          apiManagerTimeSlots(),
          apiManagerPricing(),
          apiManagerDeposit(),
        ]);
        setPayments(paymentData.payments || []);
        setAccounts(accountData.accounts || []);
        setMaintenance(maintenanceData.maintenance || []);
        setCustomers(customerData.customers || []);
        setTimeSlots(slotData.timeSlots || []);
        setPricing(pricingData.pricing || []);
        setDepositRate(Number(depositData.currentRate || 0));
      } else {
        const paymentData = await apiCustomerPayments();
        setPayments(paymentData.payments || []);
      }
    }
    const noticeData = await apiNotifications();
    setNotifications(noticeData.notifications || []);
  }
  useEffect(() => {
    if (authenticated) {
      loadData(role).catch((error) =>
        onNotify("Không tải được dữ liệu", error.message, "warning"),
      );
      return;
    }
    apiPublicData()
      .then((result) => {
        setCourts((result.courts || []).map(normalizeCourt));
        setReviews(result.reviews || []);
      })
      .catch((error) =>
        onNotify("Không tải được trang chủ", error.message, "warning"),
      );
  }, [authenticated, role]);
  function openAuth(mode = "login") {
    setAuthMode(mode);
    setAuthOpen(true);
    setLoginError("");
  }
  async function login(nextRole, identity, password) {
    setLoginError("");
    const payload = await apiLogin(identity, password, nextRole === "admin");
    saveSession(payload);
    const account = {
      ...payload.account,
      initials: payload.account?.name?.slice(0, 1) || "K",
    };
    setRole(account.role);
    setUser(account);
    setAuthenticated(true);
    setView(account.role === "customer" ? "home" : "dashboard");
  }
  async function register(body) {
    const payload = await apiRegister(body);
    saveSession(payload);
    const account = {
      ...payload.account,
      initials: payload.account?.name?.slice(0, 1) || "K",
    };
    setRole("customer");
    setUser(account);
    setAuthenticated(true);
    setView("home");
  }
  async function logout() {
    try {
      await apiLogout();
    } catch {
      /* token local vẫn được xóa */
    }
    clearSession();
    setAuthenticated(false);
    setRole("customer");
    setUser(roleUsers.customer);
  }
  async function createBooking(body) {
    try {
      const result = await apiCreateBooking(body);
      setSelectedSlot("");
      setView("orders");
      await loadData(role);
      onNotify(
        "Tạo đơn thành công",
        `Đơn ${result.booking?.id || ""} đang chờ thanh toán cọc.`,
      );
    } catch (error) {
      onNotify("Không thể tạo đơn", error.message, "warning");
    }
  }
  async function bookingAction(id, action) {
    try {
      if (role === "customer") await apiBookingAction(id, action);
      else await apiStaffBookingAction(id, action);
      await loadData(role);
      onNotify("Đã cập nhật đơn", id);
    } catch (error) {
      onNotify("Không thể cập nhật đơn", error.message, "warning");
    }
  }
  async function rescheduleBooking(id, body) {
    try {
      await apiRescheduleBooking(id, body);
      await loadData(role);
      onNotify("Đã đổi lịch", "Lịch mới đã được tạo ở trạng thái chờ cọc.");
    } catch (error) {
      onNotify("Không thể đổi lịch", error.message, "warning");
    }
  }
  async function paymentAction(action, id) {
    try {
      if (action === "reconcile") await apiStaffReconcilePayment(id);
      if (action === "refund") await apiStaffRefundPayment(id);
      await loadData(role);
      onNotify("Đã cập nhật giao dịch", id);
    } catch (error) {
      onNotify("Không thể cập nhật giao dịch", error.message, "warning");
    }
  }
  async function createReview(body) {
    try {
      await apiCreateReview(body);
      await loadData(role);
      onNotify("Đã gửi đánh giá", "Cảm ơn bạn đã chia sẻ trải nghiệm.");
    } catch (error) {
      onNotify("Không thể gửi đánh giá", error.message, "warning");
    }
  }
  async function replyReview(id, reply) {
    try {
      await apiReplyReview(id, reply);
      await loadData(role);
      onNotify("Đã gửi phản hồi", "Phản hồi đã được lưu.");
    } catch (error) {
      onNotify("Không thể phản hồi", error.message, "warning");
    }
  }
  async function saveProfile(body) {
    try {
      const result = await apiUpdateProfile(body);
      setUser((current) => ({
        ...current,
        ...result.account,
        initials: body.name?.slice(0, 1) || current.initials,
      }));
      onNotify("Đã lưu thông tin", "Hồ sơ đã được cập nhật.");
    } catch (error) {
      onNotify("Không thể lưu hồ sơ", error.message, "warning");
    }
  }
  async function changePassword(body) {
    try {
      await apiChangePassword(body);
      onNotify("Đã đổi mật khẩu", "Mật khẩu mới đã được bảo vệ.");
    } catch (error) {
      onNotify("Không thể đổi mật khẩu", error.message, "warning");
    }
  }
  async function accountAction(action, payload) {
    try {
      if (action === "create") await apiAdminCreateAccount(payload);
      if (action === "status")
        await apiAdminAccountStatus(payload.email, payload.status);
      if (action === "role")
        await apiAdminAccountRole(payload.email, payload.role);
      if (action === "reset")
        await apiAdminResetPassword(payload.email, payload.password);
      await loadData(role);
      onNotify("Đã cập nhật tài khoản", payload.email || "");
    } catch (error) {
      onNotify("Không thể cập nhật tài khoản", error.message, "warning");
    }
  }
  async function maintenanceAction(action, payload) {
    try {
      if (action === "create") await apiCreateMaintenance(payload);
      else await apiApproveMaintenance(payload.id, payload.status);
      await loadData(role);
      onNotify("Đã cập nhật bảo trì", "Dữ liệu đã được đồng bộ.");
    } catch (error) {
      onNotify("Không thể cập nhật bảo trì", error.message, "warning");
    }
  }
  async function configAction(action, payload) {
    try {
      if (action === "timeSlot") await apiManagerCreateTimeSlot(payload);
      if (action === "timeSlotStatus")
        await apiManagerUpdateTimeSlot(payload.id, payload.status);
      if (action === "pricing") await apiManagerCreatePricing(payload);
      if (action === "approvePricing")
        await apiManagerApprovePricing(payload.id);
      if (action === "deposit") await apiManagerUpdateDeposit(payload.rate);
      if (action === "resolveMaintenance")
        await apiManagerResolveMaintenance(payload.id);
      if (action === "court") await apiUpdateCourt(payload.id, payload.body);
      if (action === "courtPrice")
        await apiUpdateCourtPrice(payload.id, payload.body);
      if (action === "createCourt") await apiCreateCourt(payload);
      await loadData(role);
      onNotify("Đã cập nhật cấu hình", "Dữ liệu vận hành đã được đồng bộ.");
    } catch (error) {
      onNotify("Không thể cập nhật cấu hình", error.message, "warning");
    }
  }
  async function reportAction(from, to) {
    try {
      return await apiManagerReport(from, to);
    } catch (error) {
      onNotify("Không thể tải báo cáo", error.message, "warning");
      return null;
    }
  }
  async function searchCourts(filters) {
    try {
      const result = await apiSearchCourts(filters);
      setCourts((result.courts || []).map(normalizeCourt));
    } catch (error) {
      onNotify("Không thể tra cứu sân", error.message, "warning");
    }
  }
  async function readNotifications() {
    try {
      await apiMarkNotificationsRead();
      await loadData(role);
      onNotify("Đã đánh dấu đã đọc", "Các thông báo đã được cập nhật.");
    } catch (error) {
      onNotify("Không thể cập nhật thông báo", error.message, "warning");
    }
  }
  function bookCourt(id, nextDate, nextTime) {
    setSelectedCourt(id);
    if (nextDate) setDate(nextDate);
    setSelectedSlot(nextTime || "");
    setView("request");
  }
  async function switchRole(next) {
    if (next === role) return;
    const demo = {
      customer: ["user1@sanvui.vn", "User123@"],
      manager: ["manager@sanvui.vn", "User123@"],
      admin: ["admin@sanvui.vn", "Admin123@"],
    }[next];
    try {
      await login(next, demo[0], demo[1]);
    } catch (error) {
      onNotify("Không thể đổi vai trò", error.message, "warning");
    }
  }
  if (!authenticated) {
    if (authOpen)
      return (
        <LoginPage
          startMode={authMode}
          onBack={() => setAuthOpen(false)}
          onLogin={login}
          onRegister={register}
          onForgot={apiForgotPassword}
          error={loginError}
        />
      );
    return (
      <PublicHomePage
        courtList={courts}
        onLogin={() => openAuth("login")}
        onRegister={() => openAuth("register")}
        onBook={() => openAuth("login")}
        onSearch={searchCourts}
      />
    );
  }
  return (
    <div className="sportbook-app">
      <aside className="sportbook-sidebar">
        <div className="sportbook-brand">
          <strong>SanNha</strong>
          <span>Đặt sân thể thao</span>
        </div>
        <select
          className="sportbook-role-select"
          value={role}
          onChange={(event) => switchRole(event.target.value)}
        >
          <option value="customer">Khách hàng</option>
          <option value="manager">Nhân viên quản lý sân</option>
          <option value="admin">Quản trị viên</option>
        </select>
        <nav className="sportbook-nav">
          {currentNavigation.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "active" : ""}
              onClick={() => setView(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sportbook-sidebar-footer">
          <button
            onClick={() =>
              onNotify("Trợ giúp", "Trung tâm hỗ trợ đang sẵn sàng.")
            }
          >
            Trợ giúp
          </button>
          <button onClick={logout}>Đăng xuất</button>
        </div>
      </aside>
      <main className="sportbook-main">
        <header className="sportbook-topbar">
          <div>
            <h1>{pageTitle}</h1>
            <p>{pageSubtitle}</p>
          </div>
          <div className="sportbook-account">
            <span>{user.initials}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{roleLabels[role]}</small>
            </div>
          </div>
        </header>
        <div className="sportbook-content">
          <AppContent
            role={role}
            view={view}
            setView={setView}
            user={user}
            orders={orders}
            courts={courts}
            payments={payments}
            reviews={reviews}
            notifications={notifications}
            accounts={accounts}
            maintenance={maintenance}
            timeSlots={timeSlots}
            pricing={pricing}
            depositRate={depositRate}
            onReload={() => loadData(role)}
            onReadNotifications={readNotifications}
            onNotify={onNotify}
            onBookAction={bookingAction}
            onPaymentAction={paymentAction}
            onReschedule={rescheduleBooking}
            onCreateBooking={createBooking}
            onCreateReview={createReview}
            onReplyReview={replyReview}
            onProfile={saveProfile}
            onChangePassword={changePassword}
            onAccountAction={accountAction}
            onMaintenanceAction={maintenanceAction}
            onConfigAction={configAction}
            onReport={reportAction}
            onSearch={searchCourts}
            selectedCourt={selectedCourt}
            setSelectedCourt={setSelectedCourt}
            date={date}
            setDate={setDate}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
            onBook={bookCourt}
          />
        </div>
      </main>
      {notice && (
        <div className={"toast " + notice.tone}>
          <strong>{notice.title}</strong>
          <span>{notice.message}</span>
        </div>
      )}
    </div>
  );
}

export default UngDung;
