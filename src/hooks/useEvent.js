import { useState, useCallback } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "/api/event",
  withCredentials: true,
});

export const useEvent = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = async (method, url, data = null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api({ method, url, data });
      return response.data;
    } catch (err) {
      const errorMessage =
        err.response?.data || err.message || "Request failed";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getTags = useCallback(() => request("GET", "/tags"), []);

  const getStates = useCallback(() => request("GET", "/states"), []);

  const getEventsPage = useCallback((pageNumber = 0) => {
    return request("GET", `/pageableBasicEventInfo?pageNumber=${pageNumber}`);
  }, []);

  const addEvent = useCallback(
    (eventData) => request("POST", "/add", eventData),
    [],
  );

  const generateBracket = useCallback(
    (eventId) => request("POST", "/bracket/generate", eventId),
    [],
  );

  const getEventById = useCallback((id) => {
    return request("GET", `/${id}`);
  }, []);

  return {
    loading,
    error,
    getTags,
    getStates,
    getEventById,
    getEventsPage,
    addEvent,
    generateBracket,
  };
};
