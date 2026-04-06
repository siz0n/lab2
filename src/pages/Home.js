import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { deleteUser, getUsers } from "../services/userApi";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [currentUserData, setCurrentUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadUsers = async () => {
      try {
        setLoading(true);
        const response = await getUsers();
        const allUsers = response.data;

        if (user?.role === "ADMIN") {
          setUsers(allUsers);
        } else {
          const ownUser = allUsers.find((item) => item.username === user?.username);
          setCurrentUserData(ownUser || null);
        }

        setError("");
      } catch (err) {
        setError("Не удалось загрузить данные.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [user, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDelete = async (id) => {
    if (user?.role !== "ADMIN") {
      setError("Удаление доступно только ADMIN.");
      return;
    }

    const isConfirmed = window.confirm("Удалить пользователя?");
    if (!isConfirmed) return;

    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((item) => item.id !== id));
      setError("");
    } catch (err) {
      setError("Не удалось удалить пользователя.");
    }
  };

  return (
    <main className="container page">
      <div className="topbar card" style={{ marginBottom: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0 }}>Data Security SPA</h2>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              Пользователь: <strong>{user?.username}</strong> | Роль: <strong>{user?.role}</strong>
            </p>
          </div>
          <button className="btn btn-danger" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </div>

      <div className="page-head">
        <div>
          <h1>{user?.role === "ADMIN" ? "Пользователи системы" : "Мои данные"}</h1>
          <p className="muted">
            {user?.role === "ADMIN"
              ? "Просмотр и управление данными пользователей"
              : "Просмотр и изменение своих персональных данных и согласия"}
          </p>
        </div>

        {user?.role === "ADMIN" && (
          <Link className="btn btn-primary" to="/add">
            Добавить пользователя
          </Link>
        )}
      </div>

      {error && <div className="alert">{error}</div>}
      {loading && <div className="card">Загрузка данных...</div>}

      {!loading && user?.role === "ADMIN" && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Логин</th>
                <th>Роль</th>
                <th>Согласие</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.username}</td>
                    <td>
                      <span className={`badge ${item.role === "ADMIN" ? "badge-admin" : "badge-user"}`}>
                        {item.role}
                      </span>
                    </td>
                    <td>
                      <span className={item.consentActive ? "status-ok" : "status-no"}>
                        {item.consentActive ? "Активно" : "Нет"}
                      </span>
                    </td>
                    <td className="actions">
                      <Link className="btn btn-light" to={`/detail/${item.id}`}>
                        Подробнее
                      </Link>
                      <Link className="btn btn-light" to={`/edit/${item.id}`}>
                        Редактировать
                      </Link>
                      <button className="btn btn-danger" onClick={() => handleDelete(item.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">Пользователи не найдены.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && user?.role !== "ADMIN" && currentUserData && (
        <div className="card detail-card">
          <div className="detail-head">
            <div>
              <h1>{currentUserData.username}</h1>
              <p className="muted">Личный кабинет пользователя</p>
            </div>
            <span className="badge badge-user">{currentUserData.role}</span>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Логин</span>
              <span>{currentUserData.username}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Согласие</span>
              <span className={currentUserData.consentActive ? "status-ok" : "status-no"}>
                {currentUserData.consentActive ? "Действует" : "Не действует"}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Роль</span>
              <span>{currentUserData.role}</span>
            </div>

            <div className="detail-item detail-item-full">
              <span className="detail-label">Персональные данные</span>
              <span>{currentUserData.personalData}</span>
            </div>
          </div>

          <div className="actions">
            <Link className="btn btn-primary" to={`/edit/${currentUserData.id}`}>
              Редактировать данные
            </Link>
          </div>
        </div>
      )}

      {!loading && user?.role !== "ADMIN" && !currentUserData && (
        <div className="alert">Данные текущего пользователя не найдены.</div>
      )}
    </main>
  );
};

export default Home;