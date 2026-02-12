import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchCourses, enrollCourse, dropCourse } from "../api/courses";
import { getMyEnrollments } from "../api/enrollments";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import {
  Calendar,
  Clock,
  Users,
  LogOut,
  BookOpen,
  Trash2,
  Moon,
  Sun,
} from "lucide-react";
import { useDarkMode } from "../hooks/useDarkMode";

interface StudentDashboardProps {
  token: string;
  onLogout: () => void;
}

export function StudentDashboard({ token, onLogout }: StudentDashboardProps) {
  const queryClient = useQueryClient();
  const { isDark, toggle } = useDarkMode();
  const [showEnrolled, setShowEnrolled] = useState(true);

  const { data: courses, isLoading: loadingCourses } = useQuery({
    queryKey: ["courses"],
    queryFn: () => fetchCourses(token),
  });

  const { data: enrollments, isLoading: loadingEnrollments } = useQuery({
    queryKey: ["myEnrollments"],
    queryFn: () => getMyEnrollments(token),
  });

  const enrollMutation = useMutation({
    mutationFn: (courseId: number) => enrollCourse(token, courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["myEnrollments"] });
      alert("✅ Enrolled successfully!");
    },
    onError: (err: any) => {
      const errorDetail = err.response?.data?.detail;
      if (errorDetail?.error === "SCHEDULE_CONFLICT") {
        alert(
          "⚠️ Schedule Conflict: " +
            (errorDetail?.message ||
              "This course conflicts with your existing schedule."),
        );
      } else if (errorDetail?.error === "COURSE_FULL") {
        alert(
          "⚠️ Course Full: " +
            (errorDetail?.message ||
              "This course has reached maximum capacity."),
        );
      } else if (errorDetail?.error === "ALREADY_ENROLLED") {
        alert(
          "ℹ️ Already Enrolled: " +
            (errorDetail?.message ||
              "You are already enrolled in this course."),
        );
      } else {
        alert(
          "❌ Enrollment Failed: " +
            (errorDetail?.message || err.message || "An error occurred"),
        );
      }
    },
  });

  const dropMutation = useMutation({
    mutationFn: (enrollmentId: number) => dropCourse(token, enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["myEnrollments"] });
      alert("✅ Course dropped successfully!");
    },
    onError: (err: any) => {
      alert(
        "❌ Failed to drop course: " +
          (err.response?.data?.detail?.message || err.message),
      );
    },
  });

  if (loadingCourses || loadingEnrollments) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const enrolledCourses =
    courses?.filter((c) => enrollments?.some((e) => e.course_id === c.id)) ||
    [];

  const availableCourses =
    courses?.filter((c) => !enrollments?.some((e) => e.course_id === c.id)) ||
    [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              <span className="ml-2 text-xl font-bold text-slate-900 dark:text-white">
                Mini Uni
              </span>
              <span className="ml-4 px-2 py-1 text-xs font-medium bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full">
                Student
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggle}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 hover:scale-105 transition-all duration-150 ease-in-out"
              >
                {isDark ? (
                  <Sun className="h-5 w-5 text-slate-400" />
                ) : (
                  <Moon className="h-5 w-5 text-slate-600" />
                )}
              </button>
              {isDark ? (
                <Button
                  variant="outline"
                  onClick={onLogout}
                  className="text-gray-300 border-gray-500 hover:bg-[#28364e]"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </Button>
              ) : (
                <Button variant="outline" onClick={onLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        {/* Toggle Tabs */}
        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setShowEnrolled(true)}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              showEnrolled
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            My Courses ({enrolledCourses.length})
          </button>
          <button
            onClick={() => setShowEnrolled(false)}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              !showEnrolled
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            Browse Courses ({availableCourses.length})
          </button>
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(showEnrolled ? enrolledCourses : availableCourses).map((course) => {
            const isFull = course.enrollment_count >= course.max_capacity;
            const myEnrollment = enrollments?.find(
              (e) => e.course_id === course.id,
            );

            return (
              <Card
                key={course.id}
                className="flex flex-col h-full bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all"
              >
                <div className="flex-1 p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {course.name}
                    </h3>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        isFull
                          ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                          : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                      }`}
                    >
                      {isFull ? "Full" : "Open"}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-2 text-indigo-500" />
                      <span>
                        {course.enrollment_count} / {course.max_capacity}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-indigo-500" />
                      <span>{course.days}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-indigo-500" />
                      <span>
                        {course.start_time} - {course.end_time}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  {myEnrollment ? (
                    <Button
                      variant="danger"
                      className="w-full"
                      onClick={() => dropMutation.mutate(myEnrollment.id)}
                      disabled={dropMutation.isPending}
                      isLoading={dropMutation.isPending}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Drop Course
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={() => enrollMutation.mutate(course.id)}
                      disabled={isFull || enrollMutation.isPending}
                      isLoading={enrollMutation.isPending}
                    >
                      {isFull ? "Course Full" : "Enroll Now"}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {(showEnrolled ? enrolledCourses : availableCourses).length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400">
              {showEnrolled
                ? "You haven't enrolled in any courses yet."
                : "No courses available to enroll."}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
