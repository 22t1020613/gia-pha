import React, { useState } from "react";

const LS_USERS_KEY = "gp_users";
function getUsers() {
  const s = localStorage.getItem(LS_USERS_KEY);
  return s ? JSON.parse(s) : [];
}
function saveUsers(users) {
  localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
}

export default function Forgot({ onSwitchLogin }) {
  const [username, setUsername] = useState("");
  const [stage, setStage] = useState(0); // 0 enter username, 1 set new password
  const [err, setErr] = useState("");
  const [newPass, setNewPass] = useState("");

  function handleFind(e) {
    e.preventDefault();
    const users = getUsers();
    const u = users.find(x => x.username === username);
    if (!u) { setErr("Không tìm thấy tài khoản."); return; }
    setErr("");
    setStage(1);
  }

  function handleReset(e) {
    e.preventDefault();
    if (newPass.length < 3) { setErr("Mật khẩu ít nhất 3 ký tự."); return; }
    const users = getUsers();
    const idx = users.findIndex(x => x.username === username);
    if (idx === -1) { setErr("Lỗi, không tìm thấy."); return; }
    users[idx].password = newPass;
    saveUsers(users);
    alert("Đổi mật khẩu thành công. Đăng nhập bằng mật khẩu mới.");
    onSwitchLogin();
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Quên mật khẩu</h2>
        {stage === 0 ? (
          <form onSubmit={handleFind} className="login-form">
            <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Nhập tên đăng nhập" />
            <button type="submit">Tìm tài khoản</button>
            {err && <div className="error">{err}</div>}
            <div className="login-links">
              <button className="link-btn" onClick={onSwitchLogin}>Quay lại</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReset} className="login-form">
            <input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="Mật khẩu mới" />
            <button type="submit">Đặt lại mật khẩu</button>
            {err && <div className="error">{err}</div>}
          </form>
        )}
      </div>
    </div>
  );
}
