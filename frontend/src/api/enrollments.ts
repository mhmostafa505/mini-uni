import axios from "axios";

const API_URL = "http://localhost:8000";

export interface Enrollment {
    id: number;
    student_id: number;
    course_id: number;
    enrolled_at: string;
    grade: number | null;
}

export const getMyEnrollments = async (token: string): Promise<Enrollment[]> => {
    const response = await axios.get(`${API_URL}/enrollments/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};
