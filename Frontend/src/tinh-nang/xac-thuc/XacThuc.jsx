import { useState } from "react";
import { Icon } from "../../dung-chung/giao-dien";

function XacThuc({ mode, close, login }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const isLogin = mode === "login";
  return (
    <div className="modal-backdrop open">
      <div className="modal">
        <div className="modal-head">
          <div>
            <h2>
              {isLogin ? "Đăng nhập tài khoản" : "Tạo tài khoản khách hàng"}
            </h2>
            <p>Truy cập chức năng đặt sân và quản lý lịch.</p>
          </div>
          <button className="modal-close" onClick={() => close()}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">
          <div className="auth-tabs">
            <button
              className={isLogin ? "auth-tab active" : "auth-tab"}
              onClick={() => close("login")}
            >
              Đăng nhập
            </button>
            <button
              className={!isLogin ? "auth-tab active" : "auth-tab"}
              onClick={() => close("register")}
            >
              Đăng ký
            </button>
          </div>
          <div className="form-grid">
            <div className="field full">
              <label>
                {isLogin ? "Tên đăng nhập hoặc Email" : "Họ và tên"}
              </label>
              <input
                className="form-control"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={isLogin ? "minhanh" : "Nguyễn Văn A"}
              />
            </div>
            <div className="field full">
              <label>Mật khẩu</label>
              <input
                className="form-control"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tối thiểu 6 ký tự"
              />
            </div>
          </div>
          {isLogin && (
            <div className="auth-hint">
              Tài khoản mẫu: <b>minhanh / 123456</b> hoặc{" "}
              <b>admin / admin123</b>
            </div>
          )}
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={() => close()}>
            Đóng
          </button>
          <button
            className="btn btn-primary"
            onClick={() => (isLogin ? login({ username, password }) : close())}
          >
            {isLogin ? "Đăng nhập" : "Tạo tài khoản"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default XacThuc;
