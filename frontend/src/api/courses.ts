import axios from "axios";
import type { Course } from "../types/api";

const API_URL = "http://localhost:8000";

export const fetchCourses = async (token: string): Promise<Course[]> => {
    const response = await axios.get(`${API_URL}/courses`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const createCourse = async (token: string, courseData: any): Promise<Course> => {
    const response = await axios.post(`${API_URL}/courses`, courseData, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const enrollCourse = async (token: string, courseId: number): Promise<void> => {
    await axios.post(
        `${API_URL}/enrollments`,
        { course_id: courseId },
        { headers: { Authorization: `Bearer ${token}` } }
    );
};

export const dropCourse = async (token: string, enrollmentId: number): Promise<void> => {
    await axios.delete(`${API_URL}/enrollments/${enrollmentId}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const updateCourse = async (token: string, courseId: number, courseData: any): Promise<Course> => {
    const response = await axios.put(`${API_URL}/courses/${courseId}`, courseData, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
};

export const deleteCourse = async (token: string, courseId: number): Promise<void> => {
    await axios.delete(`${API_URL}/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const deleteCourseEnrollment = async (token: string, courseId: number, enrollmentId: number): Promise<void> => {
    await axios.delete(`${API_URL}/courses/${courseId}/enrollments/${enrollmentId}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};
