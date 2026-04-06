import axios from "axios";

const API_URL = "http://localhost:5000/users";

export const getUsers = async () => {
  return await axios.get(API_URL);
};

export const getUserById = async (id) => {
  return await axios.get(`${API_URL}/${id}`);
};

export const createUser = async (userData) => {
  return await axios.post(API_URL, userData, {
    headers: { "Content-Type": "application/json" },
  });
};

export const updateUser = async (id, userData) => {
  return await axios.put(`${API_URL}/${id}`, userData, {
    headers: { "Content-Type": "application/json" },
  });
};

export const deleteUser = async (id) => {
  return await axios.delete(`${API_URL}/${id}`);
};