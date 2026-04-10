import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:9091/api",
});

// Automatically add JWT token to every request if it exists in storage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;