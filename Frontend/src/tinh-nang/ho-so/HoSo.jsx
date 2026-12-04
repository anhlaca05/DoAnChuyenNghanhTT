import { useEffect, useState } from "react";
import { Icon } from "../../dung-chung/giao-dien";

function HoSo({
  user,
  onProfile = () => {},
  onChangePassword = () => {},
  onNotify = () => {},
}) {
  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    username: user?.username || "",
  });
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  });
  useEffect(
    () =>
      setProfile({
        name: user?.name || "",
        phone: user?.phone || "",
        email: user?.email || "",
        username: user?.username || "",
      }),
    [user],
  );
  function save(event) {
    event.preventDefault();
    onProfile({ name: profile.name, phone: profile.phone });
  }
  function change(event) {
    event.preventDefault();
    if (password.newPassword !== password.confirm)
      return onNotify(
        "Mật khẩu không khớp",
        "Vui lòng nhập lại phần xác nhận.",
        "warning",
      );
    onChangePassword({
      currentPassword: password.currentPassword,
      newPassword: password.newPassword,
    });
    setPassword({ currentPassword: "", newPassword: "", confirm: "" });
  }
  return (
    <div className="grid two-col">
      <form className="panel" onSubmit={save}>
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Thông tin cá nhân</h2>
            <p className="panel-sub">Thông tin liên hệ dùng khi đặt sân</p>
          </div>
          <div className="avatar" style={{ width: 48, height: 48 }}>
            {user?.initials || "KH"}
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label>Họ và tên</label>
            <input
              className="form-control"
              required
              value={profile.name}
              onChange={(event) =>
                setProfile({ ...profile, name: event.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Số điện thoại</label>
            <input
              className="form-control"
              value={profile.phone}
              onChange={(event) =>
                setProfile({ ...profile, phone: event.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="form-control" value={profile.email} disabled />
          </div>
          <div className="field">
            <label>Tên đăng nhập</label>
            <input className="form-control" value={profile.username} disabled />
          </div>
        </div>
        <button className="btn btn-primary" type="submit">
          Lưu thông tin
        </button>
      </form>
      <form className="panel" onSubmit={change}>
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Bảo mật tài khoản</h2>
            <p className="panel-sub">
              Đổi mật khẩu định kỳ để bảo vệ tài khoản
            </p>
          </div>
          <Icon name="lock" />
        </div>
        <div className="form-grid">
          <div className="field full">
            <label>Mật khẩu hiện tại</label>
            <input
              className="form-control"
              type="password"
              required
              value={password.currentPassword}
              onChange={(event) =>
                setPassword({
                  ...password,
                  currentPassword: event.target.value,
                })
              }
            />
          </div>
          <div className="field">
            <label>Mật khẩu mới</label>
            <input
              className="form-control"
              type="password"
              minLength="8"
              required
              value={password.newPassword}
              onChange={(event) =>
                setPassword({ ...password, newPassword: event.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Xác nhận mật khẩu</label>
            <input
              className="form-control"
              type="password"
              required
              value={password.confirm}
              onChange={(event) =>
                setPassword({ ...password, confirm: event.target.value })
              }
            />
          </div>
        </div>
        <button className="btn btn-soft" type="submit">
          Đổi mật khẩu
        </button>
      </form>
    </div>
  );
}

export default HoSo;
