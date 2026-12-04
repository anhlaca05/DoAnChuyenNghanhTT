import { useState } from "react";
import { Status } from "../../dung-chung/giao-dien";

const labels = {
  customer: "Khách hàng",
  manager: "Nhân viên quản lý sân",
  admin: "Quản trị viên",
};

function TaiKhoan({ accounts = [], onAction = () => {}, onNotify = () => {} }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    name: "",
    phone: "",
    password: "",
    role: "manager",
  });
  const [open, setOpen] = useState(false);
  function submit(event) {
    event.preventDefault();
    onAction("create", form);
    setForm({
      username: "",
      email: "",
      name: "",
      phone: "",
      password: "",
      role: "manager",
    });
    setOpen(false);
  }
  return (
    <section className="panel">
      <div className="toolbar">
        <input className="input grow" placeholder="Tìm theo tên, email..." />
        <button className="btn btn-primary" onClick={() => setOpen(!open)}>
          + Tạo tài khoản nội bộ
        </button>
      </div>
      {open && (
        <form className="filter-card" onSubmit={submit}>
          <div className="form-grid">
            <label>
              Tên đăng nhập
              <input
                className="form-control"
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
                className="form-control"
                required
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
              />
            </label>
            <label>
              Họ và tên
              <input
                className="form-control"
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </label>
            <label>
              Số điện thoại
              <input
                className="form-control"
                value={form.phone}
                onChange={(event) =>
                  setForm({ ...form, phone: event.target.value })
                }
              />
            </label>
            <label>
              Mật khẩu tạm thời
              <input
                className="form-control"
                required
                minLength="6"
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
              />
            </label>
            <label>
              Vai trò
              <select
                className="select"
                value={form.role}
                onChange={(event) =>
                  setForm({ ...form, role: event.target.value })
                }
              >
                <option value="manager">Nhân viên quản lý sân</option>
                <option value="admin">Quản trị viên</option>
              </select>
            </label>
          </div>
          <button className="btn btn-primary" type="submit">
            Tạo tài khoản
          </button>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Vai trò</th>
              <th>Ngày tạo</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => {
              const active = account.status === "ACTIVE";
              return (
                <tr key={account.email}>
                  <td className="cell-title">
                    {account.name}
                    <div className="cell-sub">{account.email}</div>
                  </td>
                  <td>{labels[account.role] || account.role}</td>
                  <td>{account.created_at || "—"}</td>
                  <td>
                    <Status tone={active ? "success" : "danger"}>
                      {active ? "Hoạt động" : "Đã khóa"}
                    </Status>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="tiny-btn"
                        onClick={() =>
                          onAction("status", {
                            email: account.email,
                            status: active ? "LOCKED" : "ACTIVE",
                          })
                        }
                      >
                        {active ? "Khóa" : "Mở khóa"}
                      </button>
                      <button
                        className="tiny-btn"
                        onClick={() =>
                          onAction("role", {
                            email: account.email,
                            role:
                              account.role === "manager" ? "admin" : "manager",
                          })
                        }
                      >
                        Đổi vai trò
                      </button>
                      <button
                        className="tiny-btn"
                        onClick={() => {
                          const password = window.prompt(
                            "Nhập mật khẩu tạm thời mới:",
                          );
                          if (password)
                            onAction("reset", {
                              email: account.email,
                              password,
                            });
                        }}
                      >
                        Đặt lại MK
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!accounts.length && (
              <tr>
                <td colSpan="5" className="empty-state">
                  Chưa có tài khoản.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="cell-sub">
        Chỉ quản trị viên mới có quyền tạo tài khoản nội bộ và khóa/mở khóa.
      </p>
    </section>
  );
}

export default TaiKhoan;
