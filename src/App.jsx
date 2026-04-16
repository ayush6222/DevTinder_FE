import { memo } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import Connections from "./pages/Connections";
import Friends from "./pages/Friends";
import LoadingScreen from "./components/ui/LoadingScreen";

// ── Route guards ───────────────────────────────────────────

const ProtectedRoute = memo(function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen message="Checking session…" />;
  return user ? children : <Navigate to="/login" replace />;
});

const GuestRoute = memo(function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return children; // show page optimistically during load
  return user ? <Navigate to="/feed" replace /> : children;
});

// ── Route tree ─────────────────────────────────────────────

function AppRoutes() {
  return (
    <div className="min-h-screen bg-base-100 flex flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/"           element={<GuestRoute><Home /></GuestRoute>} />
          <Route path="/login"      element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/signup"     element={<GuestRoute><Signup /></GuestRoute>} />
          <Route path="/feed"       element={<ProtectedRoute><Feed /></ProtectedRoute>} />
          <Route path="/profile"    element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/friends"     element={<ProtectedRoute><Friends /></ProtectedRoute>} />
          <Route path="/connections" element={<ProtectedRoute><Connections /></ProtectedRoute>} />
          <Route path="*"           element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

// ── Root ───────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: "12px", fontSize: "14px" },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
