"use client";

import {
  Activity,
  ArrowRight,
  Banknote,
  CircleUserRound,
  Power,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { money } from "../lib/format";
import { useApiData } from "../hooks/use-api-data";
import { useToast } from "../state/toast-context";
import {
  ConfirmDialog,
  ErrorState,
  LoadingState,
  PageHeader,
  StatusBadge,
} from "../components/ui";

export function AdminOverviewPage({ onNavigate }) {
  const stats = useApiData("/admin/stats");
  const audit = useApiData("/admin/audit?page=0&size=6", [], {
    initialValue: { content: [] },
  });

  if (stats.loading) {
    return (
      <section>
        <PageHeader title="Admin overview" />
        <LoadingState cards={4} />
      </section>
    );
  }

  if (stats.error) {
    return (
      <section>
        <PageHeader title="Admin overview" />
        <ErrorState message={stats.error} onRetry={stats.reload} />
      </section>
    );
  }

  const cards = [
    { label: "Total users", value: stats.data.totalUsers, icon: Users },
    { label: "Active users", value: stats.data.activeUsers, icon: CircleUserRound },
    { label: "Transactions", value: stats.data.totalTransactions, icon: Activity },
    {
      label: "Recorded volume",
      value: money(stats.data.totalRecordedVolume),
      icon: Banknote,
    },
  ];

  return (
    <section>
      <PageHeader
        eyebrow="Application health"
        title="Admin overview"
        description="Aggregate visibility without exposing private transaction descriptions."
      />
      <div className="admin-metrics">
        {cards.map(({ label, value, icon: Icon }) => (
          <article key={label}>
            <span>
              <Icon size={20} />
            </span>
            <small>{label}</small>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="admin-grid">
        <article className="content-card admin-actions-card">
          <span className="admin-shield">
            <ShieldCheck size={28} />
          </span>
          <h2>Access administration</h2>
          <p>
            Activate or disable user accounts. Password hashes and raw financial
            descriptions are never exposed through these endpoints.
          </p>
          <button className="button primary" onClick={() => onNavigate("users")}>
            Manage users <ArrowRight size={16} />
          </button>
        </article>
        <article className="content-card audit-preview">
          <div className="card-heading inline">
            <div>
              <span className="eyebrow">RECENT EVENTS</span>
              <h2>Audit activity</h2>
            </div>
            <button className="text-link" onClick={() => onNavigate("audit")}>
              Full log <ArrowRight size={15} />
            </button>
          </div>
          <div className="audit-list">
            {(audit.data?.content || []).map((entry) => (
              <div key={entry.id}>
                <span className="audit-dot" />
                <div>
                  <strong>{entry.action.replaceAll("_", " ")}</strong>
                  <small>
                    {entry.userEmail || "System"} · {entry.entityType}
                  </small>
                </div>
                <time>{new Date(entry.timestamp).toLocaleString("en-IN")}</time>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

export function UsersPage() {
  const { notify } = useToast();
  const [page, setPage] = useState(0);
  const users = useApiData(`/admin/users?page=${page}&size=15`, [page], {
    initialValue: { content: [] },
  });
  const [target, setTarget] = useState(null);

  const toggle = async () => {
    try {
      await http.post(`/admin/users/${target.id}/toggle-status`, {});
      notify(
        target.status === "ACTIVE" ? "User disabled." : "User activated.",
      );
      setTarget(null);
      users.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Administration"
        title="User management"
        description="Role and status controls are enforced by Spring Security."
      />
      <div className="content-card table-card">
        {users.loading ? (
          <LoadingState cards={3} />
        ) : users.error ? (
          <ErrorState message={users.error} onRetry={users.reload} />
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Currency</th>
                    <th>Joined</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.data.content.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-user-cell">
                          <span>{user.fullName[0]}</span>
                          <div>
                            <strong>{user.fullName}</strong>
                            <small>{user.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{user.role}</td>
                      <td>
                        <StatusBadge
                          tone={user.status === "ACTIVE" ? "positive" : "danger"}
                        >
                          {user.status}
                        </StatusBadge>
                      </td>
                      <td>{user.preferredCurrency}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString("en-IN")}</td>
                      <td>
                        <button
                          className="button secondary compact"
                          onClick={() => setTarget(user)}
                        >
                          <Power size={15} />
                          {user.status === "ACTIVE" ? "Disable" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.data.totalPages > 1 && (
              <div className="pagination">
                <button disabled={users.data.first} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <span>
                  Page {users.data.page + 1} of {users.data.totalPages}
                </span>
                <button disabled={users.data.last} onClick={() => setPage(page + 1)}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {target && (
        <ConfirmDialog
          danger={target.status === "ACTIVE"}
          title={`${target.status === "ACTIVE" ? "Disable" : "Activate"} user?`}
          message={`${target.fullName} will ${
            target.status === "ACTIVE"
              ? "lose access immediately"
              : "be allowed to sign in again"
          }.`}
          confirmLabel={target.status === "ACTIVE" ? "Disable user" : "Activate user"}
          onClose={() => setTarget(null)}
          onConfirm={toggle}
        />
      )}
    </section>
  );
}

export function AuditPage() {
  const [page, setPage] = useState(0);
  const audit = useApiData(`/admin/audit?page=${page}&size=20`, [page], {
    initialValue: { content: [] },
  });

  return (
    <section>
      <PageHeader
        eyebrow="Traceability"
        title="Audit log"
        description="A concise history of important authentication and financial actions."
      />
      <div className="content-card table-card">
        {audit.loading ? (
          <LoadingState cards={4} />
        ) : audit.error ? (
          <ErrorState message={audit.error} onRetry={audit.reload} />
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>User</th>
                    <th>Entity</th>
                    <th>Summary</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.data.content.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <strong>{entry.action.replaceAll("_", " ")}</strong>
                      </td>
                      <td>{entry.userEmail || "System"}</td>
                      <td>
                        {entry.entityType}
                        {entry.entityId ? ` #${entry.entityId}` : ""}
                      </td>
                      <td>{entry.summary || "—"}</td>
                      <td>{new Date(entry.timestamp).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {audit.data.totalPages > 1 && (
              <div className="pagination">
                <button disabled={audit.data.first} onClick={() => setPage(page - 1)}>
                  Previous
                </button>
                <span>
                  Page {audit.data.page + 1} of {audit.data.totalPages}
                </span>
                <button disabled={audit.data.last} onClick={() => setPage(page + 1)}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
