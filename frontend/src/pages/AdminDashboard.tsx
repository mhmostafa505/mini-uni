import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllUsers, getAllCoursesAdmin, createUser } from "../api/admin";
import { deleteCourse, updateCourse } from "../api/courses";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import {
  Users,
  BookOpen,
  LogOut,
  Moon,
  Sun,
  Trash2,
  GraduationCap,
  Edit,
  Filter,
  Plus,
  X,
  ChevronDown,
  Clock,
} from "lucide-react";
import { useDarkMode } from "../hooks/useDarkMode";

interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
}

export function AdminDashboard({ token, onLogout }: AdminDashboardProps) {
  const queryClient = useQueryClient();
  const { isDark, toggle } = useDarkMode();
  const [activeTab, setActiveTab] = useState<"users" | "courses">("users");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [editingDays, setEditingDays] = useState<string[]>([]);

  const [creatingUser, setCreatingUser] = useState(false);

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: () => getAllUsers(token),
  });

  const { data: courses, isLoading: loadingCourses } = useQuery({
    queryKey: ["adminCourses"],
    queryFn: () => getAllCoursesAdmin(token),
  });

  const deleteCourseMutation = useMutation({
    mutationFn: (courseId: number) => deleteCourse(token, courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminCourses"] });
      alert("✅ Course deleted successfully!");
    },
    onError: () => alert("❌ Failed to delete course"),
  });

  const updateCourseMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      updateCourse(token, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminCourses"] });
      setEditingCourse(null);
      alert("✅ Course updated successfully!");
    },
    onError: () => alert("❌ Failed to update course"),
  });

  const createUserMutation = useMutation({
    mutationFn: (userData: any) => createUser(token, userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      setCreatingUser(false);
      alert("✅ User created successfully!");
    },
    onError: (err: any) => {
      alert(
        "❌ Failed to create user: " +
          (err.response?.data?.detail?.message || err.message),
      );
    },
  });

  const isLoading = loadingUsers || loadingCourses;

  const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const roleColors = {
    STUDENT: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    PROFESSOR:
      "bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200",
    ADMIN:
      "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
    student: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    professor:
      "bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200",
    admin:
      "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
  };

  // Filter users by role
  const filteredUsers =
    roleFilter === "ALL"
      ? users
      : users?.filter((u: any) => u.role.toUpperCase() === roleFilter);

  // Count users by role
  const studentCount =
    users?.filter((u: any) => u.role.toUpperCase() === "STUDENT").length || 0;
  const professorCount =
    users?.filter((u: any) => u.role.toUpperCase() === "PROFESSOR").length || 0;
  const adminCount =
    users?.filter((u: any) => u.role.toUpperCase() === "ADMIN").length || 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              <span className="ml-2 text-xl font-bold text-slate-900 dark:text-white">
                Mini Uni
              </span>
              <span className="ml-4 px-2 py-1 text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full">
                Admin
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
        <div className="mb-8">
          <h1 className="text-3xl mb-1 font-bold text-slate-900 dark:text-white">
            System Administration
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Manage users, courses, and enrollments
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 mb-8 md:grid-cols-3">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  Total Users
                </p>
                <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                  {users?.length || 0}
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  {studentCount} Students, {professorCount} Professors,{" "}
                  {adminCount} Admins
                </p>
              </div>
              <Users className="h-12 w-12 text-blue-600 dark:text-blue-400 opacity-50" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800">
            <div className="flex items-center justify-between mt-2.5">
              <div>
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  Total Courses
                </p>
                <p className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">
                  {courses?.length || 0}
                </p>
              </div>
              <BookOpen className="h-12 w-12 text-emerald-600 dark:text-emerald-400 opacity-50" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between mt-2.5">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                  Total Enrollments
                </p>
                <p className="text-3xl font-bold text-purple-900 dark:text-purple-100">
                  {courses?.reduce(
                    (sum: number, c: any) => sum + c.enrollment_count,
                    0,
                  ) || 0}
                </p>
              </div>
              <GraduationCap className="h-12 w-12 text-purple-600 dark:text-purple-400 opacity-50" />
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab("users")}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeTab === "users"
                  ? "bg-purple-600 text-white shadow-lg"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Users className="inline h-4 w-4 mr-2" />
              Users ({users?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab("courses")}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeTab === "courses"
                  ? "bg-purple-600 text-white shadow-lg"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <BookOpen className="inline h-4 w-4 mr-2" />
              Courses ({courses?.length || 0})
            </button>
          </div>
          {activeTab === "users" && (
            <Button
              onClick={() => setCreatingUser(true)}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create User
            </Button>
          )}
        </div>

        {/* Users Table */}
        {activeTab === "users" && (
          <>
            {/* Role Filter */}
            <div className="mb-4 flex items-center gap-4">
              <Filter className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              <div className="relative">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="appearance-none px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="ALL">All Roles ({users?.length})</option>
                  <option value="STUDENT">Students ({studentCount})</option>
                  <option value="PROFESSOR">
                    Professors ({professorCount})
                  </option>
                  <option value="ADMIN">Admins ({adminCount})</option>
                </select>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500">
                  <ChevronDown className="h-4 w-4" />
                </span>
              </div>
            </div>

            <Card className="overflow-hidden bg-white dark:bg-slate-800 dark:border-gray-500">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Role
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {filteredUsers?.map((user: any) => (
                      <tr
                        key={user.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-900/50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white">
                          {user.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                          {user.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[user.role as keyof typeof roleColors]}`}
                          >
                            {user.role.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}

        {/* Courses Table */}
        {activeTab === "courses" && (
          <Card className="overflow-hidden bg-white dark:bg-slate-800 dark:border-gray-500">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Course Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Professor ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Schedule
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Enrollment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {courses?.map((course: any) => (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-900/50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white">
                        {course.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                        {course.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                        {course.professor_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                        {course.days} {course.start_time}-{course.end_time}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            course.enrollment_count >= course.max_capacity
                              ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {course.enrollment_count} / {course.max_capacity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingCourse(course);
                              setEditingDays(course.days.split(","));
                            }}
                            className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${course.name}"?`)) {
                                deleteCourseMutation.mutate(course.id);
                              }
                            }}
                            className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>

      {/* Edit Course Modal */}
      {editingCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="max-w-lg w-full bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Edit Course
              </h2>
              <button
                onClick={() => setEditingCourse(null)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                updateCourseMutation.mutate({
                  id: editingCourse.id,
                  data: {
                    name: formData.get("name"),
                    days: formData.get("days"),
                    start_time: formData.get("start_time"),
                    end_time: formData.get("end_time"),
                    max_capacity: parseInt(
                      formData.get("max_capacity") as string,
                    ),
                    professor_id: editingCourse.professor_id,
                  },
                });
              }}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Course Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={editingCourse.name}
                    required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Days
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {WEEK_DAYS.map((day) => {
                      const active = editingDays.includes(day);

                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setEditingDays((prev) =>
                              prev.includes(day)
                                ? prev.filter((d) => d !== day)
                                : [...prev, day],
                            )
                          }
                          className={`rounded-lg border px-3 py-2 text-sm font-medium transition
            ${
              active
                ? "bg-purple-600 text-white border-purple-600"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-purple-500"
            }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="hidden"
                    name="days"
                    value={editingDays.join(",")}
                    required
                  />

                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Selected: {editingDays.join(",")}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Start Time
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        name="start_time"
                        defaultValue={editingCourse.start_time}
                        required
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                      />
                      <Clock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      End Time
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        name="end_time"
                        defaultValue={editingCourse.end_time}
                        required
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                      />
                      <Clock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    name="max_capacity"
                    defaultValue={editingCourse.max_capacity}
                    required
                    min="1"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                {isDark ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="text-gray-200 border-gray-500 hover:bg-[#28364e]"
                    onClick={() => setEditingCourse(null)}
                  >
                    Cancel
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingCourse(null)}
                  >
                    Cancel
                  </Button>
                )}

                <Button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {creatingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="max-w-lg w-full bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Create New User
              </h2>
              <button
                onClick={() => setCreatingUser(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                createUserMutation.mutate({
                  name: formData.get("name"),
                  email: formData.get("email"),
                  password: formData.get("password"),
                  role: formData.get("role"),
                });
              }}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Role
                  </label>
                  <div className="relative">
                    <select
                      name="role"
                      required
                      className="appearance-none w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:focus:border-purple-600"
                    >
                      <option value="student">Student</option>
                      <option value="professor">Professor</option>
                    </select>
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                {isDark ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="text-gray-200 border-gray-500 hover:bg-[#28364e]"
                    onClick={() => setCreatingUser(false)}
                  >
                    Cancel
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCreatingUser(false)}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Create User
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
