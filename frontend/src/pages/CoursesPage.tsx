import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchCourses, enrollCourse, dropCourse } from "../api/courses";
import { getMyEnrollments } from "../api/enrollments";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Calendar, Clock, Users, LogOut, BookOpen, Trash2, Shield, GraduationCap } from "lucide-react";

interface CoursesPageProps {
  token: string;
  onLogout: () => void;
}

export function CoursesPage({ token, onLogout }: CoursesPageProps) {
  const queryClient = useQueryClient();

  // Fetch all courses
  const { data: courses, isLoading: loadingCourses, error } = useQuery({
    queryKey: ["courses"],
    queryFn: () => fetchCourses(token),
  });

  // Fetch my enrollments
  const { data: enrollments, isLoading: loadingEnrollments } = useQuery({
    queryKey: ["myEnrollments"],
    queryFn: () => getMyEnrollments(token),
  });

  const enrollMutation = useMutation({
    mutationFn: (courseId: number) => enrollCourse(token, courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["myEnrollments"] });
      alert("Enrolled successfully!");
    },
    onError: (err: any) => {
      alert(err.response?.data?.detail?.message || "Failed to enroll");
    },
  });

  const dropMutation = useMutation({
    mutationFn: (enrollmentId: number) => dropCourse(token, enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["myEnrollments"] });
      alert("Dropped course successfully!");
    },
    onError: (err: any) => {
      alert(err.response?.data?.detail?.message || "Failed to drop course");
    },
  });

  if (loadingCourses || loadingEnrollments) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-600">
      Error loading courses. Please try again.
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-primary" />
              <span className="ml-2 text-xl font-bold text-slate-900">Mini Uni</span>

              <div className="hidden md:flex ml-10 space-x-4">
                <Link to="/courses" className="text-slate-500 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">Courses</Link>
                <Link to="/professor" className="text-slate-500 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">Professor</Link>
                <Link to="/admin" className="text-slate-500 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">Admin</Link>
              </div>
            </div>
            <div className="flex items-center">
              <span className="mr-4 text-xs text-slate-400">beta</span>
              <Button variant="outline" onClick={onLogout} className="ml-4">
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-slate-900 sm:text-3xl sm:truncate">
              Available Courses
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse and enroll in courses for the upcoming semester.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses?.map((course) => {
            const isFull = course.enrollment_count >= course.max_capacity;
            const myEnrollment = enrollments?.find(e => e.course_id === course.id);
            const isEnrolled = !!myEnrollment;

            return (
              <Card key={course.id} className="flex flex-col h-full hover:shadow-md transition-shadow duration-200">
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">{course.name}</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isFull ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                      {isFull ? 'Full' : 'Open'}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center text-sm text-slate-600">
                      <Users className="flex-shrink-0 mr-1.5 h-4 w-4 text-slate-400" />
                      <span>{course.enrollment_count} / {course.max_capacity} enrolled</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-slate-400" />
                      <span>{course.days}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-slate-400" />
                      <span>{course.start_time} - {course.end_time}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  {isEnrolled ? (
                    <Button
                      variant="danger"
                      className="w-full justify-center"
                      onClick={() => dropMutation.mutate(myEnrollment!.id)}
                      disabled={dropMutation.isPending}
                      isLoading={dropMutation.isPending}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Drop Course
                    </Button>
                  ) : (
                    <Button
                      className="w-full justify-center"
                      onClick={() => enrollMutation.mutate(course.id)}
                      disabled={isFull || enrollMutation.isPending}
                      isLoading={enrollMutation.isPending}
                    >
                      {isFull ? 'Waitlist (Full)' : 'Enroll Now'}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
