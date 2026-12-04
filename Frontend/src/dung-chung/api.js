const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:3001/api"
).replace(/\/$/, "");
const TOKEN_KEY = "sportbook_token";
const ACCOUNT_KEY = "sportbook_account";

export function getToken() {
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function saveSession(payload) {
  if (payload?.token) window.localStorage.setItem(TOKEN_KEY, payload.token);
  if (payload?.account)
    window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(payload.account));
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(ACCOUNT_KEY);
}

export function storedAccount() {
  try {
    return JSON.parse(window.localStorage.getItem(ACCOUNT_KEY) || "null");
  } catch {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body:
      options.body && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body,
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text };
  }
  if (!response.ok)
    throw new Error(data.error || `API error ${response.status}`);
  return data;
}

export const apiLogin = (identity, password, admin = false) =>
  apiFetch(admin ? "/auth/admin-login" : "/auth/login", {
    method: "POST",
    body: { identity, password },
  });
export const apiRegister = (body) =>
  apiFetch("/auth/register", { method: "POST", body });
export const apiForgotPassword = (email) =>
  apiFetch("/auth/forgot-password", { method: "POST", body: { email } });
export const apiResetPassword = (body) =>
  apiFetch("/auth/reset-password", { method: "POST", body });
export const apiSession = () => apiFetch("/auth/session");
export const apiLogout = () => apiFetch("/auth/logout", { method: "POST" });
export const apiPublicData = () => apiFetch("/public-data");
export const apiSearchCourts = ({
  category = "",
  area = "",
  date = "",
  time = "",
} = {}) => {
  const query = new URLSearchParams({ category, area, date, time });
  return apiFetch(`/courts?${query.toString()}`);
};
export const apiCourtAvailability = (id, date) =>
  apiFetch(
    `/courts/${encodeURIComponent(id)}/availability?date=${encodeURIComponent(date)}`,
  );
export const apiAccountData = () => apiFetch("/data");
export const apiCustomerPayments = () => apiFetch("/payments");
export const apiStaffBookings = () => apiFetch("/staff/bookings");
export const apiStaffCustomers = () => apiFetch("/staff/customers");
export const apiStaffPayments = () => apiFetch("/staff/payments");
export const apiStaffReconcilePayment = (id) =>
  apiFetch(`/staff/payments/${encodeURIComponent(id)}/reconcile`, {
    method: "PATCH",
  });
export const apiStaffRefundPayment = (id) =>
  apiFetch(`/staff/payments/${encodeURIComponent(id)}/refund`, {
    method: "POST",
  });
export const apiStaffReviews = () => apiFetch("/staff/reviews");
export const apiStaffMaintenance = () => apiFetch("/staff/maintenance");
export const apiStaffAffectedBookings = (id) =>
  apiFetch(`/staff/maintenance/${encodeURIComponent(id)}/affected`);
export const apiNotifications = () => apiFetch("/notifications");
export const apiCreateBooking = (body) =>
  apiFetch("/bookings", { method: "POST", body });
export const apiBookingAction = (id, action) =>
  apiFetch(`/bookings/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { action },
  });
export const apiRescheduleBooking = (id, body) =>
  apiFetch(`/bookings/${encodeURIComponent(id)}/reschedule`, {
    method: "PATCH",
    body,
  });
export const apiStaffBookingAction = (id, action) =>
  apiFetch(`/staff/bookings/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { action },
  });
export const apiCreateReview = (body) =>
  apiFetch("/reviews", { method: "POST", body });
export const apiReplyReview = (id, reply) =>
  apiFetch(`/staff/reviews/${encodeURIComponent(id)}/reply`, {
    method: "PATCH",
    body: { reply },
  });
export const apiUpdateProfile = (body) =>
  apiFetch("/profile", { method: "PATCH", body });
export const apiChangePassword = (body) =>
  apiFetch("/auth/password", { method: "PATCH", body });
export const apiMarkNotificationsRead = () =>
  apiFetch("/notifications/read-all", { method: "PATCH" });
export const apiAdminAccounts = () => apiFetch("/admin/accounts");
export const apiAdminCreateAccount = (body) =>
  apiFetch("/admin/accounts", { method: "POST", body });
export const apiAdminAccountStatus = (email, status) =>
  apiFetch(`/admin/accounts/${encodeURIComponent(email)}/status`, {
    method: "PATCH",
    body: { status },
  });
export const apiAdminAccountRole = (email, role) =>
  apiFetch(`/admin/accounts/${encodeURIComponent(email)}/role`, {
    method: "PATCH",
    body: { role },
  });
export const apiAdminResetPassword = (email, password) =>
  apiFetch(`/admin/accounts/${encodeURIComponent(email)}/reset-password`, {
    method: "POST",
    body: { password },
  });
export const apiManagerReport = (from, to) =>
  apiFetch(
    `/manager/reports?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
  );
export const apiManagerTimeSlots = () => apiFetch("/manager/time-slots");
export const apiManagerCreateTimeSlot = (body) =>
  apiFetch("/manager/time-slots", { method: "POST", body });
export const apiManagerUpdateTimeSlot = (id, status) =>
  apiFetch(`/manager/time-slots/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { status },
  });
export const apiManagerPricing = () => apiFetch("/manager/pricing");
export const apiManagerCreatePricing = (body) =>
  apiFetch("/manager/pricing", { method: "POST", body });
export const apiManagerApprovePricing = (id) =>
  apiFetch(`/manager/pricing/${encodeURIComponent(id)}/approve`, {
    method: "PATCH",
  });
export const apiManagerDeposit = () => apiFetch("/manager/deposit");
export const apiManagerUpdateDeposit = (rate) =>
  apiFetch("/manager/deposit", { method: "PUT", body: { rate } });
export const apiManagerResolveMaintenance = (id) =>
  apiFetch(`/manager/maintenance/${encodeURIComponent(id)}/resolve`, {
    method: "POST",
  });
export const apiCourtsManagement = () => apiFetch("/courts/management");
export const apiCreateCourt = (body) =>
  apiFetch("/courts", { method: "POST", body });
export const apiUpdateCourt = (id, body) =>
  apiFetch(`/courts/${encodeURIComponent(id)}`, { method: "PATCH", body });
export const apiUpdateCourtPrice = (id, body) =>
  apiFetch(`/courts/${encodeURIComponent(id)}/price`, { method: "PUT", body });
export const apiCreateMaintenance = (body) =>
  apiFetch("/staff/maintenance", { method: "POST", body });
export const apiApproveMaintenance = (id, status) =>
  apiFetch(`/manager/maintenance/${encodeURIComponent(id)}/approve`, {
    method: "PATCH",
    body: { status },
  });

export function normalizeCourt(item) {
  const rawStatus = String(item.status || "").toUpperCase();
  const status =
    rawStatus === "ACTIVE" || rawStatus === "ĐANG HOẠT ĐỘNG"
      ? "Đang hoạt động"
      : rawStatus === "INACTIVE" || rawStatus === "TẠM ĐÓNG"
        ? "Tạm đóng"
        : rawStatus === "MAINTENANCE" || rawStatus === "BẢO TRÌ"
          ? "Bảo trì"
          : item.status || "Tạm đóng";
  return {
    ...item,
    id: item.id,
    sport: item.sport || item.category || "Thể thao",
    type: item.type || item.badge || item.category || "Sân thể thao",
    price: Number(item.price || 0),
    image: item.image || item.imageUrl || "",
    status,
  };
}

export function normalizeBooking(item) {
  const rawDate = String(item.date || item.booking_date || "");
  const date = rawDate.includes("-")
    ? rawDate.split("-").reverse().join("/")
    : rawDate;
  return {
    ...item,
    id: item.id,
    customer: item.customer || item.customer_name || "",
    court: item.court || item.courtName || item.court_name || "",
    date,
    total: Number(item.total ?? item.price ?? 0),
    deposit: Number(item.deposit ?? item.deposit_amount ?? 0),
    time: item.time || item.time_slot || "",
    status: item.status || "Chờ cọc",
    payment: item.payment || "Chưa thanh toán",
  };
}

export function toIsoDate(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parts = value.split("/");
  return parts.length === 3
    ? `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`
    : value;
}
