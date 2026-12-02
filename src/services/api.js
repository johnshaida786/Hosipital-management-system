import axios from "axios";

// One Axios instance for the whole app. The backend URL comes from frontend/.env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://3.27.254.233:5000/api",
  timeout: 15000,
});

// Before every request: attach the JWT in the "x-access-token" header.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["x-access-token"] = token;
  return config;
});

// After every response: if the token is expired/invalid, clear it and tell the app.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const code = error.response?.data?.code;
    if (code === "TOKEN_EXPIRED" || code === "TOKEN_INVALID") {
      localStorage.removeItem("token");
      window.dispatchEvent(new CustomEvent("auth:expired", { detail: error.response.data.message }));
    }
    return Promise.reject(error);
  }
);

// Turns any Axios error into a short message that is safe to show the user.
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request) return "Cannot reach the server. Please check that the backend is running.";
  return "Something went wrong. Please try again.";
};

export default api;
