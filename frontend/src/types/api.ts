export type UserRole = "student" | "professor" | "admin";

export interface Course {
  id: number;
  name: string;
  professor_id: number | null;
  start_time: string;
  end_time: string;
  days: string;
  max_capacity: number;
  enrollment_count: number;
}

export interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  enrolled_at: string;
  grade: string | null;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}


