"use client";

import {
  AlertTriangle,
  Bell,
  CalendarClock,
  Check,
  CheckCheck,
  ChevronRight,
  CircleDollarSign,
  Goal,
  LoaderCircle,
  RefreshCcw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { http } from "../lib/api";

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(value) {
  return new Date(`${value}T00:00:00`);
}

function daysFromToday(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((parseDate(value).getTime() - today.getTime()) / DAY_MS);
}

function buildNotifications(dashboard, recurringItems) {
  const notifications = [];

  for (const budget of dashboard.budgets || []) {
    if (budget.overspent) {
      notifications.push({
        id: `budget-${budget.id}-${budget.month}-${budget.year}-exceeded`,
        tone: "critical",
        icon: AlertTriangle,
        title: `${budget.categoryName} budget exceeded`,
        message: `Spending is at ${budget.utilizationPercentage}% of the monthly limit.`,
        meta: "Budget alert",
        route: "budgets",
        priority: 0,
      });
    } else if (budget.utilizationPercentage >= 80) {
      notifications.push({
        id: `budget-${budget.id}-${budget.month}-${budget.year}-warning`,
        tone: "warning",
        icon: CircleDollarSign,
        title: `${budget.categoryName} is nearing its limit`,
        message: `${budget.utilizationPercentage}% of the monthly budget has been used.`,
        meta: "Budget alert",
        route: "budgets",
        priority: 1,
      });
    }
  }

  for (const item of recurringItems || []) {
    if (!item.active || !item.nextExecutionDate) continue;
    const days = daysFromToday(item.nextExecutionDate);
    if (days <= 3) {
      notifications.push({
        id: `recurring-${item.id}-${item.nextExecutionDate}`,
        tone: days < 0 ? "critical" : "info",
        icon: CalendarClock,
        title: days < 0 ? `${item.description} needs attention` : `${item.description} is coming up`,
        message:
          days < 0
            ? `The scheduled date was ${item.nextExecutionDate}. Review the recurring entry.`
            : days === 0
              ? "This recurring entry is scheduled for today."
              : `Scheduled in ${days} day${days === 1 ? "" : "s"}.`,
        meta: "Recurring payment",
        route: "recurring",
        priority: days < 0 ? 0 : 2,
      });
    }
  }

  for (const goal of dashboard.savingsGoals || []) {
    if (goal.status === "COMPLETED") {
      notifications.push({
        id: `goal-${goal.id}-completed`,
        tone: "success",
        icon: Check,
        title: `${goal.name} is fully funded`,
        message: "Your savings target has been reached.",
        meta: "Savings milestone",
        route: "goals",
        priority: 3,
      });
      continue;
    }
    if (goal.status !== "ACTIVE" || !goal.targetDate) continue;
    const days = daysFromToday(goal.targetDate);
    if (days <= 30) {
      notifications.push({
        id: `goal-${goal.id}-${goal.targetDate}`,
        tone: days < 0 ? "critical" : "warning",
        icon: Goal,
        title: days < 0 ? `${goal.name} target date passed` : `${goal.name} is due soon`,
        message:
          days < 0
            ? "Review the target date or contribution plan."
            : `${days} day${days === 1 ? "" : "s"} remaining to reach this goal.`,
        meta: "Savings goal",
        route: "goals",
        priority: days < 0 ? 0 : 2,
      });
    }
  }

  return notifications.sort((left, right) => left.priority - right.priority);
}

function readStorage(key) {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function NotificationCenter({ userId, onNavigate }) {
  const rootRef = useRef(null);
  const requestSequence = useRef(0);
  const storageKey = `finsight_notification_reads_${userId}`;
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [readIds, setReadIds] = useState(() => readStorage(storageKey));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    try {
      const [dashboard, recurring] = await Promise.all([
        http.get("/dashboard"),
        http.get("/recurring"),
      ]);
      if (requestId !== requestSequence.current) return;
      setItems(buildNotifications(dashboard, recurring));
      setError("");
    } catch {
      if (requestId !== requestSequence.current) return;
      setError("Notifications could not be refreshed.");
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    setReadIds(readStorage(storageKey));
  }, [storageKey]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      window.clearInterval(timer);
      requestSequence.current += 1;
    };
  }, [refresh]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const unreadCount = useMemo(
    () => items.filter((item) => !readIds.includes(item.id)).length,
    [items, readIds],
  );

  const persistReads = (next) => {
    const trimmed = [...new Set(next)].slice(-200);
    setReadIds(trimmed);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(trimmed));
    } catch {
      // The notification center remains usable when browser storage is unavailable.
    }
  };

  const markAllRead = () => {
    persistReads([...readIds, ...items.map((item) => item.id)]);
  };

  const openItem = (item) => {
    persistReads([...readIds, item.id]);
    setOpen(false);
    onNavigate(item.route);
  };

  return (
    <div className="notification-center" ref={rootRef}>
      <button
        type="button"
        className="icon-button"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen((current) => !current);
          if (!open) refresh();
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="notification-count" aria-hidden="true">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          className="notification-panel"
          role="dialog"
          aria-labelledby="notification-heading"
        >
          <header>
            <div>
              <span>FINANCIAL ALERTS</span>
              <h2 id="notification-heading">Notifications</h2>
            </div>
            <button
              type="button"
              className="notification-read-all"
              onClick={markAllRead}
              disabled={!unreadCount}
            >
              <CheckCheck size={15} /> Mark all read
            </button>
          </header>

          <div className="notification-list" aria-live="polite">
            {loading ? (
              <div className="notification-state">
                <LoaderCircle className="spin" size={20} />
                <span>Refreshing alerts…</span>
              </div>
            ) : error ? (
              <div className="notification-state error">
                <AlertTriangle size={20} />
                <span>{error}</span>
                <button type="button" onClick={refresh}>
                  <RefreshCcw size={14} /> Retry
                </button>
              </div>
            ) : items.length ? (
              items.map((item) => {
                const Icon = item.icon;
                const unread = !readIds.includes(item.id);
                return (
                  <button
                    type="button"
                    className={`notification-item ${unread ? "unread" : ""}`}
                    key={item.id}
                    onClick={() => openItem(item)}
                  >
                    <span className={`notification-icon ${item.tone}`}>
                      <Icon size={17} />
                    </span>
                    <span className="notification-copy">
                      <small>{item.meta}</small>
                      <strong>{item.title}</strong>
                      <p>{item.message}</p>
                    </span>
                    {unread && <i className="notification-unread" />}
                    <ChevronRight size={16} />
                  </button>
                );
              })
            ) : (
              <div className="notification-state empty">
                <span>
                  <Check size={20} />
                </span>
                <strong>You’re all caught up</strong>
                <p>New budget, goal and recurring-payment alerts will appear here.</p>
              </div>
            )}
          </div>

          <footer>
            <span>Updated automatically every minute</span>
            <button type="button" onClick={refresh}>
              <RefreshCcw size={13} /> Refresh
            </button>
          </footer>
        </section>
      )}
    </div>
  );
}
