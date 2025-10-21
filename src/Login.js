import React, { useState } from "react";

const LS_USERS_KEY = "gp_users";
function getUsers() {
  const s = localStorage.getItem(LS_USERS_KEY);
  return s ? JSON.parse(s) : [];
}

export default function Login({ onSwitchRegister, onSwitchForgot, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const users = getUsers();
    const u = users.find(x => x.username === username && x.password === password);
    if (u) {
      setErr("");
      onLogin(u);
    } else {
      setErr("Sai tên đăng nhập hoặc mật khẩu.");
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Đăng nhập</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Tên đăng nhập" />
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mật khẩu" />
          <button type="submit">Đăng nhập</button>
          {err && <div className="error">{err}</div>}
        </form>
        <div className="login-links">
          <button className="link-btn" onClick={onSwitchRegister}>Đăng ký</button>
          <button className="link-btn" onClick={onSwitchForgot}>Quên mật khẩu</button>
        </div>
        <div className="hint">Tài khoản mẫu: <b>admin</b> / <b>123</b></div>
      </div>
    </div>
  );
}
