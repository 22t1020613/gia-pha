import React, { useState } from "react";

const LS_USERS_KEY = "gp_users";
function getUsers() {
  const s = localStorage.getItem(LS_USERS_KEY);
  return s ? JSON.parse(s) : [];
}
function saveUsers(users) {
  localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
}

export default function Register({ onSwitchLogin }) {
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setErr(""); setOk("");
    if (!username || !password) { setErr("Vui lòng nhập đầy đủ."); return; }
    const users = getUsers();
    if (users.find(u => u.username === username)) { setErr("Tên đăng nhập đã tồn tại."); return; }
    users.push({ username, password, fullname });
    saveUsers(users);
    setOk("Đăng ký thành công. Bạn có thể đăng nhập ngay.");
    setUsername(""); setPassword(""); setFullname("");
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Đăng ký</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <input value={fullname} onChange={e=>setFullname(e.target.value)} placeholder="Họ tên (tùy chọn)" />
          <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Tên đăng nhập" />
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mật khẩu" />
          <button type="submit">Đăng ký</button>
          {err && <div className="error">{err}</div>}
          {ok && <div className="ok">{ok}</div>}
        </form>
        <div className="login-links">
          <button className="link-btn" onClick={onSwitchLogin}>Quay về đăng nhập</button>
        </div>
      </div>
    </div>
  );
}
