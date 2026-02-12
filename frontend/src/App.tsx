import { useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { useCurrentUser } from "./hooks/useCurrentUser";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";
import { StudentDashboard } from "./pages/StudentDashboard";
import { ProfessorDashboard } from "./pages/ProfessorDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";

function App() {
  const { token, setToken, logout, isAuthenticated } = useAuth();
  const { data: currentUser, isLoading } = useCurrentUser(token);
  const navigate = useNavigate();

  // Redirect based on role after login
  useEffect(() => {
    if (isAuthenticated && currentUser && !isLoading) {
      const path = window.location.pathname;
      if (path === "/" || path === "/login") {
        const role = currentUser.role.toUpperCase();
        switch (role) {
          case "STUDENT":
            navigate("/student", { replace: true });
            break;
          case "PROFESSOR":
            navigate("/professor", { replace: true });
            break;
          case "ADMIN":
            navigate("/admin", { replace: true });
            break;
        }
      }
    }
  }, [isAuthenticated, currentUser, isLoading, navigate]);

  if (isLoading && isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage onGetStarted={() => navigate("/login")} />} />
      <Route
        path="/login"
        element={
          <LoginPage
            onLogin={(newToken) => {
              setToken(newToken);
            }}
          />
        }
      />

      {/* Protected Routes */}
      <Route
        path="/student"
        element={
          isAuthenticated && currentUser?.role.toUpperCase() === "STUDENT"
            ? <StudentDashboard token={token!} onLogout={logout} />
            : <Navigate to="/login" />
        }
      />

      <Route
        path="/professor"
        element={
          isAuthenticated && currentUser?.role.toUpperCase() === "PROFESSOR"
            ? <ProfessorDashboard token={token!} onLogout={logout} currentUser={currentUser} />
            : <Navigate to="/login" />
        }
      />

      <Route
        path="/admin"
        element={
          isAuthenticated && currentUser?.role.toUpperCase() === "ADMIN"
            ? <AdminDashboard token={token!} onLogout={logout} />
            : <Navigate to="/login" />
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
