import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT) || 3001;
const allowedOrigins = (
  process.env.FRONTEND_ORIGIN ||
  "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_request, response) => {
  response.json({
    name: "Website API",
    status: "running",
    health: "/api/health",
  });
});

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    message: "Backend đang hoạt động",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/example", (_request, response) => {
  response.json({
    message: "Đây là API mẫu. Hãy thay bằng dữ liệu và chức năng của website.",
    data: [],
  });
});

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "Không tìm thấy API này." });
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    response.status(400).json({ error: "Nội dung JSON không hợp lệ." });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "Đã xảy ra lỗi máy chủ." });
});

app.listen(port, () => {
  console.log(`Backend đang chạy tại http://localhost:${port}`);
});
