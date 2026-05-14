import { useState, useCallback } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "/api/profile",
  withCredentials: true,
});

export const useProfile = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Отримання профілю за ID
  const getProfile = useCallback(async (userId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/${userId}`);
      return response.data;
    } catch (err) {
      const msg =
        err.response?.data || err.message || "Failed to fetch profile";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Оновлення профілю
  const updateProfile = useCallback(async (userId, profileData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/${userId}`, profileData);
      return response.data;
    } catch (err) {
      const msg =
        err.response?.data || err.message || "Failed to update profile";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const changePassword = useCallback(async (userId, passwordData) => {
    setLoading(true);
    setError(null);
    try {
      await api.post(`/changePassword/${userId}`, passwordData);
      return true;
    } catch (err) {
      const msg =
        err.response?.data || err.message || "Failed to change password";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { getProfile, updateProfile, changePassword, loading, error };
};
