import axios from "axios";
import type { LoginResponse } from "../types/api";

const API_URL = "http://localhost:8000";

export const login = async (email: string, password: string): Promise<LoginResponse> => {
    // Send JSON payload matching LoginRequest schema (backend/app/schemas/auth.py)
    const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
    });
    return response.data;
};
