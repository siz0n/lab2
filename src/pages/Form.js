import React, { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { createUser, getUserById, updateUser } from "../services/userApi";
import { useAuth } from "../context/AuthContext";

const Form = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, logout, isAuthenticated } = useAuth();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "USER",
    personalData: "",
    consentActive: false,
  });

  const [loadedUser, setLoadedUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !isEditMode) return;

    const loadUser = async () => {
      try {
        setLoading(true);
        const response = await getUserById(id);
        setLoadedUser(response.data);
        setFormData(response.data);
      } catch (err) {
        setError("Не удалось загрузить данные пользователя.");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id, isEditMode, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isEditMode && currentUser?.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  if (
    isEditMode &&
    loadedUser &&
    currentUser?.role !== "ADMIN" &&
    currentUser?.username !== loadedUser.username
  ) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    if (currentUser?.role !== "ADMIN" && name === "role") {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    if (!formData.username.trim()) return "Введите логин.";
    if (!formData.password.trim()) return "Введите пароль.";
    if (!formData.personalData.trim()) return "Введите персональные данные.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      let dataToSave = { ...formData };

      if (currentUser?.role !== "ADMIN" && loadedUser) {
        dataToSave.role = loadedUser.role;
        dataToSave.username = loadedUser.username;
      }

      if (isEditMode) {
        await updateUser(id, dataToSave);
      } else {
        await createUser(dataToSave);
      }

      navigate("/");
    } catch (err) {
      setError("Не удалось сохранить пользователя.");
    } finally {
      setLoading(false);
    }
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

      <div className="card form-card">
        <h1>{isEditMode ? "Редактирование пользователя" : "Добавление пользователя"}</h1>
        <p className="muted">Заполните данные и сохраните изменения</p>

        {error && <div className="alert">{error}</div>}

        <form className="form grid-form" onSubmit={handleSubmit}>
          <label>
            Логин
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              disabled={currentUser?.role !== "ADMIN" && isEditMode}
            />
          </label>

          <label>
            Пароль
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
            />
          </label>

          <label>
            Роль
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={currentUser?.role !== "ADMIN"}
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              name="consentActive"
              checked={formData.consentActive}
              onChange={handleChange}
            />
            Согласие на обработку данных
          </label>

          <label className="full-width">
            Персональные данные
            <textarea
              name="personalData"
              rows="5"
              value={formData.personalData}
              onChange={handleChange}
            />
          </label>

          <div className="actions full-width">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Сохранение..." : "Сохранить"}
            </button>
            <button className="btn btn-light" type="button" onClick={() => navigate("/")}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Form;