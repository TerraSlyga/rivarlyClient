import { useState, useCallback } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "/api/files",
  withCredentials: true,
});

export const useFile = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const uploadFile = useCallback(async (file) => {
    setLoading(true);
    setError(null);

    // Створюємо FormData для MultipartFile
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data; // Поверне fileName
    } catch (err) {
      const msg = err.response?.data || err.message || "Upload failed";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getFileUrl = useCallback(async (fileName) => {
    if (!fileName) return null;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/url/${fileName}`);
      return response.data; // Поверне підписаний URL
    } catch (err) {
      const msg = err.response?.data || err.message || "Failed to get URL";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { uploadFile, getFileUrl, loading, error };
};
