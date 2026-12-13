import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";

import {useAuth} from "./context/AuthContext";
import AppLayout from "./components/layout/AppLayout";
import CVMatching from "./pages/CVMatching";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

const ProtectedRoute = ({children}) => {
  const {user, loading} = useAuth();

  if (loading) {
    return <div className="auth-loading">Checking authentication...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout>
                <CVMatching />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route path="/matching" element={<Navigate to="/" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
