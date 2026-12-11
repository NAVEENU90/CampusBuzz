import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Layouts
import StudentLayout from "./components/layout/StudentLayout";
import AdminLayout from "./components/layout/AdminLayout";

// Student pages
import Home from "./pages/student/Home";
import Communities from "./pages/student/Communities";
import CommunityDetails from "./pages/student/CommunityDetails";
import PostDetails from "./pages/student/PostDetails";
import Profile from "./pages/student/Profile";
import Settings from "./pages/student/Settings";

import CreatePostModal from "./components/posts/CreatePostModal";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import ManageStudents from "./pages/admin/ManageStudents";
import ManagePosts from "./pages/admin/ManagePosts";
import ManageCommunities from "./pages/admin/ManageCommunities";
import AdminSettings from "./pages/admin/Settings";

// Protected routes
import ProtectedRoute from "./pages/auth/ProtectedRoute";
import AdminRoute from "./pages/auth/AdminRoute";

const App = () => {
  const location = useLocation();

  const isCreatePost = location.pathname === "/create-post";

  return (
    <>
      <Toaster
        position="top-right"
        containerStyle={{
          zIndex: 200,
        }}
        toastOptions={{
          duration: 3000,
          style: {
            background: "var(--campus-card)",
            color: "var(--campus-text)",
            border: "1px solid var(--campus-border)",
            borderRadius: "10px",
            fontSize: "14px",
            padding: "12px 16px",
          },
          success: {
            iconTheme: {
              primary: "var(--campus-success)",
              secondary: "var(--campus-card)",
            },
          },
          error: {
            iconTheme: {
              primary: "var(--campus-danger)",
              secondary: "var(--campus-card)",
            },
          },
        }}
      />

      <Routes location={isCreatePost ? "/" : location}>
        {/* AUTHENTICATION */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* STUDENT ROUTES */}

        <Route
          element={
            <ProtectedRoute>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Home />} />

          <Route path="dashboard" element={<Navigate to="/" replace />} />

          <Route path="communities" element={<Communities />} />

          <Route path="communities/:id" element={<CommunityDetails />} />

          <Route path="community/:id" element={<CommunityDetails />} />

          <Route
            path="explore"
            element={<Navigate to="/communities" replace />}
          />

          <Route path="posts/:id" element={<PostDetails />} />

          <Route path="post/:id" element={<PostDetails />} />

          <Route path="profile" element={<Profile />} />

          <Route path="settings" element={<Settings />} />
        </Route>

        {/* ADMIN ROUTES */}

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />

          <Route path="dashboard" element={<Navigate to="/admin" replace />} />

          <Route path="students" element={<ManageStudents />} />

          <Route path="posts" element={<ManagePosts />} />

          <Route path="communities" element={<ManageCommunities />} />

          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* FALLBACK */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {isCreatePost && (
        <ProtectedRoute>
          <CreatePostModal />
        </ProtectedRoute>
      )}
    </>
  );
};

export default App;
