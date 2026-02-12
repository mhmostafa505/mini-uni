import axios from "axios";

const API_URL = "http://localhost:8000";

export interface CurrentUser {
    id: number;
    name: string;
    email: string;
    role: "STUDENT" | "PROFESSOR" | "ADMIN";
}

export const getCurrentUser = async (token: string): Promise<CurrentUser> => {
    const response = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const getCourseEnrollments = async (token: string, courseId: number) => {
    const response = await axios.get(`${API_URL}/courses/${courseId}/enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const deleteEnrollmentAdmin = async (token: string, enrollmentId: number) => {
    await axios.delete(`${API_URL}/admin/enrollments/${enrollmentId}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const getAllUsers = async (token: string) => {
    const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const getAllCoursesAdmin = async (token: string) => {
    const response = await axios.get(`${API_URL}/admin/courses`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const createUser = async (token: string, userData: any): Promise<any> => {
    const response = await axios.post(`${API_URL}/admin/users`, userData, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};
