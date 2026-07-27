import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import FinSightApp from "./finsight-app";
import { AuthProvider } from "./state/auth-context";
import { ToastProvider } from "./state/toast-context";
import "./globals.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <FinSightApp />
      </AuthProvider>
    </ToastProvider>
  </StrictMode>,
);
