import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchCourses,
  createCourse,
  deleteCourseEnrollment,
} from "../api/courses";
import { getCourseEnrollments } from "../api/admin";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import {
  Plus,
  BookOpen,
  Clock,
  Calendar,
  Users,
  LogOut,
  X,
  Moon,
  Sun,
  Trash2,
} from "lucide-react";
import { useDarkMode } from "../hooks/useDarkMode";
import type { CurrentUser } from "../api/admin";

interface ProfessorDashboardProps {
  token: string;
  onLogout: () => void;
  currentUser: CurrentUser;
}

export function ProfessorDashboard({
  token,
  onLogout,
  currentUser,
}: ProfessorDashboardProps) {
  const queryClient = useQueryClient();
  const { isDark, toggle } = useDarkMode();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:30");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [days, setDays] = useState("");

  const [capacity, setCapacity] = useState(30);

  const { data: courses, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: () => fetchCourses(token),
  });

  const { data: enrollments } = useQuery({
    queryKey: ["courseEnrollments", selectedCourse],
    queryFn: () => getCourseEnrollments(token, selectedCourse!),
    enabled: !!selectedCourse,
  });

  const createMutation = useMutation({
    mutationFn: (newCourse: any) => createCourse(token, newCourse),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      setIsCreating(false);
      setName("");
    },
  });

  const deleteEnrollmentMutation = useMutation({
    mutationFn: ({
      courseId,
      enrollmentId,
    }: {
      courseId: number;
      enrollmentId: number;
    }) => deleteCourseEnrollment(token, courseId, enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["courseEnrollments", selectedCourse],
      });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      alert("✅ Student enrollment cancelled successfully!");
    },
    onError: () => alert("❌ Failed to cancel enrollment"),
  });

  const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      const updated = prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day];

      setDays(updated.join(","));
      return updated;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name,
      professor_id: currentUser.id,
      start_time: startTime,
      end_time: endTime,
      days,
      max_capacity: capacity,
    });
  };

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );

  // Filter to show only this professor's courses
  const myCourses =
    courses?.filter((c) => c.professor_id === currentUser.id) || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <span className="ml-2 text-xl font-bold text-slate-900 dark:text-white">
                Mini Uni
              </span>
              <span className="ml-4 px-2 py-1 text-xs font-medium bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 rounded-full">
                Professor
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white pb-1.5">
              My Courses
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Manage your courses and view enrolled students
            </p>
          </div>
          <Button
            onClick={() => setIsCreating(!isCreating)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            {isCreating ? "Cancel" : "Create Course"}
          </Button>
        </div>

        {/* Create Course Form */}
        {isCreating && (
          <Card className="mb-8 border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 dark:border-gray-600 p-6">
            <h2 className="mb-4 text-xl font-semibold text-emerald-900 dark:text-emerald-100">
              Add New Course
            </h2>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <div className="col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-600"
                  placeholder="e.g. Advanced Algorithms"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Start Time
                </label>
                <div className="relative">
                  <input
                    type="time"
                    step="1"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-600"
                  />
                  <Clock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  End Time
                </label>
                <div className="relative">
                  <input
                    type="time"
                    step="1"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-600"
                  />
                  <Clock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                </div>
              </div>

              {/* <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Days
                </label>
                <input
                  type="text"
                  required
                  //   value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-600"
                  placeholder="e.g. Mon,Wed,Fri"
                />
              </div> */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Days
                </label>

                <div className="grid grid-cols-4 gap-2">
                  {WEEK_DAYS.map((day) => {
                    const active = selectedDays.includes(day);

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium transition
            ${
              active
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-emerald-500"
            }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                {days && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Selected: {days}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Capacity
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  //value={capacity}
                  placeholder="e.g. 30"
                  onChange={(e) => setCapacity(parseInt(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-600 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>

              <div className="col-span-2 mt-4 flex justify-end">
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {createMutation.isPending ? "Creating..." : "Create Course"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Course Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myCourses.map((course) => (
            <Card
              key={course.id}
              className="flex flex-col justify-between p-6 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all"
              onClick={() => setSelectedCourse(course.id)}
            >
              <div>
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                    {course.name}
                  </h3>
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-900 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-200">
                    {course.enrollment_count} / {course.max_capacity}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{course.days}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      {course.start_time} - {course.end_time}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedCourse(course.id);
                }}
              >
                <Users className="mr-2 h-4 w-4" />
                View Students
              </Button>
            </Card>
          ))}
        </div>

        {myCourses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400">
              You haven't created any courses yet.
            </p>
          </div>
        )}
      </main>

      {/* Enrollment Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedCourse(null)}
        >
          <Card
            className="max-w-2xl w-full max-h-[80vh] overflow-auto bg-white dark:bg-slate-800 dark:border-gray-600"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Enrolled Students
                </h2>
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              {enrollments && enrollments.length > 0 ? (
                <div className="space-y-3">
                  {enrollments.map((enrollment: any) => (
                    <div
                      key={enrollment.enrollment_id}
                      className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {enrollment.student_name}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {enrollment.student_email}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Enrolled:{" "}
                          {new Date(
                            enrollment.enrolled_at,
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="danger"
                        onClick={() => {
                          if (
                            confirm(
                              `Cancel enrollment for ${enrollment.student_name}?`,
                            )
                          ) {
                            deleteEnrollmentMutation.mutate({
                              courseId: selectedCourse,
                              enrollmentId: enrollment.enrollment_id,
                            });
                          }
                        }}
                        disabled={deleteEnrollmentMutation.isPending}
                        className="text-sm"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-slate-500 dark:text-slate-400 py-8">
                  No students enrolled yet.
                </p>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
