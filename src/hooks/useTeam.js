import { useState, useCallback } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "/api/teams",
  withCredentials: true,
});

export const useTeam = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Створення команди (використовує @RequestParam)
  const createTeam = useCallback(async (title, captainId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("", null, {
        params: { title, captainId },
      });
      return response.data;
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to create team");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Додавання учасників (використовує @RequestBody)
  const addMembers = useCallback(async (teamId, userIds) => {
    setLoading(true);
    setError(null);
    try {
      await api.post(`/${teamId}/members`, userIds);
      return true;
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to add members");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Зміна капітана (використовує @RequestParam)
  const changeCaptain = useCallback(async (teamId, newCaptainId) => {
    setLoading(true);
    setError(null);
    try {
      await api.put(`/${teamId}/captain`, null, {
        params: { newCaptainId },
      });
      return true;
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to change captain");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Видалення учасника
  const removeMember = useCallback(async (teamId, userId) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/${teamId}/members/${userId}`);
      return true;
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to remove member");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Отримання даних команди
  const getTeamById = useCallback(async (teamId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/${teamId}`);
      return response.data;
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to fetch team");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Зміна іконки (використовує @RequestParam)
  const changeTeamIcon = useCallback(async (teamId, iconPath) => {
    setLoading(true);
    setError(null);
    try {
      await api.patch(`/${teamId}/icon`, null, {
        params: { iconPath },
      });
      return true;
    } catch (err) {
      setError(
        err.response?.data || err.message || "Failed to change team icon",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTeamsByUserId = useCallback(async (userId, pageNumber = 0) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/team/${userId}`, {
        params: { pageNumber },
      });
      return response.data;
    } catch (err) {
      setError(
        err.response?.data || err.message || "Failed to fetch user teams",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createTeam,
    addMembers,
    changeCaptain,
    removeMember,
    getTeamById,
    changeTeamIcon,
    getTeamsByUserId,
    loading,
    error,
  };
};
