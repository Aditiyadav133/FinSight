"use client";

import { BarChart3, Home, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import AppShell from "./components/app-shell";
import { useAuth } from "./state/auth-context";
import { LandingPage, AuthPage } from "./pages/public-pages";
import DashboardPage from "./pages/dashboard-page";
import TransactionsPage from "./pages/transactions-page";
import AccountsPage from "./pages/accounts-page";
import CategoriesPage from "./pages/categories-page";
import BudgetsPage from "./pages/budgets-page";
import RecurringPage from "./pages/recurring-page";
import GoalsPage from "./pages/goals-page";
import ReportsPage from "./pages/reports-page";
import ProfilePage from "./pages/profile-page";
import {
  AdminOverviewPage,
  AuditPage,
  UsersPage,
} from "./pages/admin-pages";

const adminRoutes = new Set(["admin", "users", "audit"]);

function hashRoute() {
  if (typeof window === "undefined") return "home";
  return window.location.hash.slice(1).split("?")[0] || "home";
}

export default function FinSightApp() {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState(hashRoute);

  useEffect(() => {
    const onHash = () => setRoute(hashRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (next) => {
    window.history.pushState(null, "", `#${next}`);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="app-loading">
        <span>
          <BarChart3 size={24} />
        </span>
        <LoaderCircle className="spin" size={22} />
        <p>Opening your financial workspace…</p>
      </div>
    );
  }

  if (!user) {
    if (route === "login" || route === "register") {
      return (
        <AuthPage
          mode={route}
          onMode={navigate}
          onBack={() => navigate("home")}
        />
      );
    }
    return <LandingPage onAuth={navigate} />;
  }

  const safeRoute = route === "home" ? "overview" : route;
  const unauthorizedAdmin =
    adminRoutes.has(safeRoute) && user.role !== "ADMIN";

  return (
    <AppShell route={safeRoute} onNavigate={navigate}>
      {unauthorizedAdmin ? (
        <NotFound
          title="Admin access required"
          message="This route is protected by role-based authorization."
          onHome={() => navigate("overview")}
        />
      ) : (
        renderRoute(safeRoute, user, navigate)
      )}
    </AppShell>
  );
}

function renderRoute(route, user, navigate) {
  const currency = user.preferredCurrency || "INR";
  switch (route) {
    case "overview":
      return <DashboardPage onNavigate={navigate} />;
    case "transactions":
      return <TransactionsPage currency={currency} />;
    case "accounts":
      return <AccountsPage currency={currency} />;
    case "categories":
      return <CategoriesPage />;
    case "budgets":
      return <BudgetsPage currency={currency} />;
    case "recurring":
      return <RecurringPage currency={currency} />;
    case "goals":
      return <GoalsPage currency={currency} />;
    case "reports":
      return <ReportsPage currency={currency} />;
    case "profile":
      return <ProfilePage />;
    case "admin":
      return <AdminOverviewPage onNavigate={navigate} />;
    case "users":
      return <UsersPage />;
    case "audit":
      return <AuditPage />;
    default:
      return (
        <NotFound
          title="Page not found"
          message="The requested FinSight route does not exist."
          onHome={() => navigate("overview")}
        />
      );
  }
}

function NotFound({ title, message, onHome }) {
  return (
    <div className="not-found">
      <span>404</span>
      <h1>{title}</h1>
      <p>{message}</p>
      <button className="button primary" onClick={onHome}>
        <Home size={17} /> Back to overview
      </button>
    </div>
  );
}
