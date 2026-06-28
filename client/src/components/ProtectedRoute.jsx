import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const { isLoaded, isSignedIn } = useClerkAuth();

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!isSignedIn) return <Navigate to="/sign-in" />;
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;