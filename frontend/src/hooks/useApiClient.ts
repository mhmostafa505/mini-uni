import axios from "axios";
import { useMemo } from "react";

const API_BASE_URL = "http://localhost:8000";

export function useApiClient(token: string | null) {
  const client = useMemo(() => {
    const instance = axios.create({
      baseURL: API_BASE_URL,
    });

    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
      return config;
    });

    return instance;
  }, [token]);

  return client;
}


