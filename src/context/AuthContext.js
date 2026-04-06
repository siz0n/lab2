import React, { createContext, useContext, useState } from "react";
import { loginUser } from "../services/authApi";
import { clearAuth, getToken, getUser } from "../utils/token";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getUser());
  const [token, setToken] = useState(getToken());

  const login = async (username, password) => {
    const result = await loginUser(username, password);
    setUser(result.user);
    setToken(result.token);
    return result;
  };

  const logout = () => {
    clearAuth();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);