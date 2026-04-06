import axios from "axios";
import { createToken, saveAuth } from "../utils/token";

const API_URL = "http://localhost:5000/users";

export const loginUser = async (username, password) => {
  const response = await axios.get(
    `${API_URL}?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
  );

  const users = response.data;

  if (!users.length) {
    throw new Error("Неверный логин или пароль");
  }

  const user = users[0];
  const token = createToken(user);

  saveAuth(token, user);

  return { user, token };
};