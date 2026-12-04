export const courts = [
  {
    id: 1,
    name: "Sân bóng đá 01",
    sport: "Bóng đá",
    type: "Bóng đá 7 người",
    price: 300000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=86",
    status: "Đang hoạt động",
  },
  {
    id: 2,
    name: "CLB cầu lông Tân Phong",
    sport: "Cầu lông",
    type: "Cầu lông tiêu chuẩn",
    price: 100000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1000&q=86",
    status: "Đang hoạt động",
  },
  {
    id: 3,
    name: "Tennis Riverside",
    sport: "Tennis",
    type: "Tennis ngoài trời",
    price: 250000,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1000&q=86",
    status: "Đang hoạt động",
  },
  {
    id: 4,
    name: "Pickleball The Yard",
    sport: "Pickleball",
    type: "Pickleball",
    price: 150000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1000&q=86",
    status: "Đang hoạt động",
  },
  {
    id: 5,
    name: "Sân bóng rổ Central Court",
    sport: "Bóng rổ",
    type: "Bóng rổ tiêu chuẩn",
    price: 200000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=86",
    status: "Bảo trì đến 04/12",
  },
  {
    id: 6,
    name: "Cầu lông Bình An Sports",
    sport: "Cầu lông",
    type: "Cầu lông tiêu chuẩn",
    price: 90000,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1000&q=86",
    status: "Đang hoạt động",
  },
];

// Danh sách vai trò người dùng
export const roles = {
  customer: "Khách hàng",
  manager: "Nhân viên quản lý sân",
  admin: "Quản trị viên",
};

// Danh sách môn thể thao
export const sports = [
  "Tất cả",
  "Bóng đá",
  "Cầu lông",
  "Tennis",
  "Pickleball",
  "Bóng rổ",
];

// Danh sách chức năng điều hướng
export const nav = [
  ["home", "Khám phá sân", "home"],
  ["booking", "Tra cứu & Đặt sân", "search"],
  ["orders", "Quản lý đơn đặt", "calendar"],
  ["payments", "Thanh toán & cọc", "card"],
  ["reviews", "Đánh giá & phản hồi", "star"],
  ["profile", "Hồ sơ cá nhân", "user"],
  ["dashboard", "Tổng quan", "grid"],
  ["courts", "Sân, giá & bảo trì", "settings"],
  ["reports", "Thống kê báo cáo", "chart"],
  ["accounts", "Tài khoản & phân quyền", "users"],
];

// Dữ liệu đơn đặt sân mẫu
export const seedOrders = [
  {
    id: "TN-261201-104",
    customer: "Nguyễn Minh Anh",
    court: "Sân bóng đá 01",
    date: "02/12/2026",
    time: "18:00 – 19:30",
    total: 300000,
    deposit: 90000,
    status: "Chờ xác nhận",
    payment: "Đã cọc",
  },
  {
    id: "TN-261130-097",
    customer: "Trần Quốc Bảo",
    court: "CLB cầu lông Tân Phong",
    date: "01/12/2026",
    time: "19:00 – 20:00",
    total: 100000,
    deposit: 30000,
    status: "Đã xác nhận",
    payment: "Đã cọc",
  },
  {
    id: "TN-261129-082",
    customer: "Lê Hoàng Nam",
    court: "Tennis Riverside",
    date: "30/11/2026",
    time: "07:00 – 08:30",
    total: 250000,
    deposit: 75000,
    status: "Hoàn thành",
    payment: "Đã thanh toán",
  },
];

// Định dạng tiền tệ Việt Nam
export const money = (value) =>
  new Intl.NumberFormat("vi-VN").format(value) + "đ";

// Danh sách biểu tượng giao diện
export const iconText = {
  home: "⌂",
  grid: "▦",
  search: "⌕",
  calendar: "▣",
  card: "▤",
  star: "☆",
  user: "♙",
  users: "♙",
  settings: "⚙",
  chart: "⌁",
  bell: "♧",
  arrow: "→",
  close: "×",
  download: "↓",
  lock: "⌑",
};
