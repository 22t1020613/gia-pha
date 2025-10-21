import React, { useState, useEffect } from "react";
import Login from "./Login";
import Register from "./Register";
import Forgot from "./Forgot";
import FamilyTreeApp from "./FamilyTreeApp";

// helper for auth
const LS_USERS_KEY = "gp_users";
function getUsers() {
  const s = localStorage.getItem(LS_USERS_KEY);
  return s ? JSON.parse(s) : [];
}
function saveUsers(users) {
  localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
}

export default function App() {
  const [view, setView] = useState("login"); // login | register | forgot | app
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // ensure there's at least one demo user for quick test (admin/123)
    const users = getUsers();
    if (!users.find(u => u.username === "admin")) {
      users.push({ username: "admin", password: "123", fullname: "Administrator" });
      saveUsers(users);
    }
  }, []);

  function handleLogin(user) {
    setCurrentUser(user);
    setView("app");
  }

  function handleLogout() {
    setCurrentUser(null);
    setView("login");
  }

  return (
    <div className="AppRoot">
      {view === "login" && (
        <Login
          onSwitchRegister={() => setView("register")}
          onSwitchForgot={() => setView("forgot")}
          onLogin={handleLogin}
        />
      )}
      {view === "register" && (
        <Register onSwitchLogin={() => setView("login")} />
      )}
      {view === "forgot" && (
        <Forgot onSwitchLogin={() => setView("login")} />
      )}
      {view === "app" && (
        <FamilyTreeApp user={currentUser} onLogout={handleLogout} />
      )}
    </div>
  );
}
