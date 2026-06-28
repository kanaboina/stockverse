import { createContext, useState, useEffect, useContext } from "react";
import { useAuth as useClerkAuth, useClerk } from "@clerk/clerk-react";
import api from "../services/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth();
  const { signOut } = useClerk();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Keep "mongo user" in sync with Clerk session.
    if (!isLoaded) return;
    if (!isSignedIn) {
      setUser(null);
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      try {
        // Fetch with an explicit token to avoid any interceptor timing issues.
        const token = await getToken();
        const { data } = await api.get("/auth/me", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        setUser(data);
      } catch {
        // If we're signed in but the profile fetch fails, keep user null and
        // let the UI show a loading/empty state (don’t redirect-loop).
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [isLoaded, isSignedIn, getToken]);

  const logout = async () => {
    await signOut();
    setUser(null);
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logout,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};