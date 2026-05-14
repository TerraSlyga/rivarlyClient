import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import axios from "axios";

const api = axios.create({
  baseURL: "/api/auth",
  withCredentials: true,
});

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { setUser, logout: clearStore } = useAuthStore();
  const navigate = useNavigate();

  const login = useCallback(
    async (nickname, password) => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.post("/login", { nickname, password });
        setUser(response.data);
        navigate("/dashboard");
      } catch (err) {
        setError(err.response?.data || err.message || "Login failed");
      } finally {
        setLoading(false);
      }
    },
    [setUser, navigate],
  );

  const register = useCallback(
    async (userData) => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.post("/register", userData);
        setUser(response.data);
        navigate("/dashboard");
      } catch (err) {
        setError(err.response?.data || err.message || "Registration failed");
      } finally {
        setLoading(false);
      }
    },
    [setUser, navigate],
  );

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await api.post("/logout");

      clearStore();

      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Logout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [clearStore, navigate]);

  return { login, register, logout, loading, error };
};
