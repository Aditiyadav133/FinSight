"use client";

import {
  ArrowLeftRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Goal,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCcw,
  Settings,
  ShieldCheck,
  Sun,
  Tags,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../state/auth-context";
import { initials } from "../lib/format";
import NotificationCenter from "./notification-center";

const primary = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "accounts", label: "Accounts", icon: CreditCard },
  { id: "budgets", label: "Budgets", icon: CircleDollarSign },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "recurring", label: "Recurring", icon: RefreshCcw },
  { id: "goals", label: "Savings goals", icon: Goal },
  { id: "reports", label: "Reports", icon: BarChart3 },
];

const admin = [
  { id: "admin", label: "Admin overview", icon: ShieldCheck },
  { id: "users", label: "User management", icon: Users },
  { id: "audit", label: "Audit log", icon: Landmark },
];

export default function AppShell({ route, onNavigate, children }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return (
      window.localStorage.getItem("finsight_theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light")
    );
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("finsight_theme", next);
  };

  const navigate = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const navItems = user?.role === "ADMIN" ? [...primary, ...admin] : primary;

  return (
    <div className={`app-frame ${collapsed ? "sidebar-collapsed" : ""}`}>
      <button
        className="mobile-menu-button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
      >
        <Menu size={22} />
      </button>
      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">
            <BarChart3 size={22} />
          </span>
          <span className="brand-copy">
            <strong>FinSight</strong>
            <small>Money, made clear.</small>
          </span>
          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="nav-label">Workspace</span>
          {navItems.map(({ id, label, icon: Icon }, index) => (
            <div key={id}>
              {user?.role === "ADMIN" && index === primary.length && (
                <span className="nav-label admin-label">Administration</span>
              )}
              <button
                className={route === id ? "active" : ""}
                onClick={() => navigate(id)}
                title={collapsed ? label : undefined}
              >
                <Icon size={19} />
                <span>{label}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className={route === "profile" ? "active" : ""}
            onClick={() => navigate("profile")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>
          <div className="sidebar-user">
            <span className="avatar">{initials(user?.fullName)}</span>
            <span className="user-copy">
              <strong>{user?.fullName}</strong>
              <small>{user?.email}</small>
            </span>
            <button onClick={logout} aria-label="Log out" title="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </div>
        <button
          className="collapse-button"
          onClick={() => setCollapsed((current) => !current)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-context">
            <span className="live-dot" />
            Financial workspace
          </div>
          <div className="topbar-actions">
            <NotificationCenter userId={user.id} onNavigate={navigate} />
            <button
              className="icon-button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <span className="topbar-avatar">{initials(user?.fullName)}</span>
          </div>
        </header>
        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
