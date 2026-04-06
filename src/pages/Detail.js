import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { getUserById } from "../services/userApi";
import { useAuth } from "../context/AuthContext";

const Detail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, logout, isAuthenticated } = useAuth();

  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadUser = async () => {
      try {
        setLoading(true);
        const response = await getUserById(id);
        setUser(response.data);
        setError("");
      } catch (err) {
        setError("Не удалось загрузить пользователя.");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser?.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <main className="container page">
      <div className="topbar card" style={{ marginBottom: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0 }}>Data Security SPA</h2>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              Пользователь: <strong>{currentUser?.username}</strong> | Роль: <strong>{currentUser?.role}</strong>
            </p>
          </div>
          <button className="btn btn-danger" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </div>

      {loading && <div className="card">Загрузка...</div>}
      {error && <div className="alert">{error}</div>}

      {!loading && user && (
        <div className="card detail-card">
          <div className="detail-head">
            <div>
              <h1>{user.username}</h1>
              <p className="muted">Карточка пользователя</p>
            </div>
            <span className={`badge ${user.role === "ADMIN" ? "badge-admin" : "badge-user"}`}>
              {user.role}
            </span>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Логин</span>
              <span>{user.username}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Согласие</span>
              <span className={user.consentActive ? "status-ok" : "status-no"}>
                {user.consentActive ? "Действует" : "Не действует"}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Роль</span>
              <span>{user.role}</span>
            </div>

            <div className="detail-item detail-item-full">
              <span className="detail-label">Персональные данные</span>
              <span>{user.personalData}</span>
            </div>
          </div>

          <div className="actions">
            <Link className="btn btn-primary" to={`/edit/${user.id}`}>
              Редактировать
            </Link>
            <Link className="btn btn-light" to="/">
              Назад
            </Link>
          </div>
        </div>
      )}
    </main>
  );
};

export default Detail;