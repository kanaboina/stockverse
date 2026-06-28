import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import App from "./App.jsx";
import "./index.css";
import { setApiTokenGetter } from "./services/api";

const ClerkApiTokenBridge = ({ children }) => {
  const { getToken, isLoaded } = useAuth();

  React.useEffect(() => {
    if (!isLoaded) return;
    setApiTokenGetter(async () => getToken());
  }, [getToken, isLoaded]);

  return children;
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}>
      <ClerkApiTokenBridge>
        <App />
      </ClerkApiTokenBridge>
    </ClerkProvider>
  </React.StrictMode>
);