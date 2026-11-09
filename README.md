# Website starter

Bộ khung website gồm frontend React/Vite và backend Express. Chạy mỗi phần trong
một terminal riêng:

```powershell
cd Frontend
npm install
npm run dev
```

```powershell
cd Backend
npm install
npm run dev
```

Frontend chạy tại `http://localhost:5173`, backend tại `http://localhost:3001`.
Frontend gọi API kiểm tra trạng thái tại `/api/health`; API mẫu nằm trong
`Backend/server.js`.

Tạo file `Backend/.env` từ `.env.example` để đổi cổng hoặc địa chỉ frontend
được phép gọi API. Có thể khai báo nhiều địa chỉ frontend, phân tách bằng dấu
phẩy.
