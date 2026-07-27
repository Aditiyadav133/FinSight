"use client";

import {
  Archive,
  CalendarDays,
  Flag,
  Goal,
  Pencil,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { money, shortDate } from "../lib/format";
import { useApiData } from "../hooks/use-api-data";
import { useToast } from "../state/toast-context";
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
  SubmitButton,
} from "../components/ui";

function GoalForm({ goal, onSaved, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    name: goal?.name || "",
    targetAmount: goal?.targetAmount || "",
    targetDate: goal?.targetDate || "",
  });
  const update = (event) =>
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...values,
        targetAmount: Number(values.targetAmount),
      };
      onSaved(
        goal
          ? await http.put(`/savings-goals/${goal.id}`, payload)
          : await http.post("/savings-goals", payload),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="modal-form" onSubmit={submit}>
      <Field
        label="Goal name"
        name="name"
        value={values.name}
        onChange={update}
        placeholder="e.g. Emergency fund"
        required
      />
      <Field
        label="Target amount"
        name="targetAmount"
        type="number"
        min="1"
        step="0.01"
        value={values.targetAmount}
        onChange={update}
        required
      />
      <Field
        label="Target date"
        name="targetDate"
        type="date"
        value={values.targetDate}
        onChange={update}
        required
      />
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>
          {goal ? "Save goal" : "Create goal"}
        </SubmitButton>
      </div>
    </form>
  );
}

function ContributionForm({ goal, onSaved, onCancel }) {
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      onSaved(
        await http.post(`/savings-goals/${goal.id}/contributions`, {
          amount: Number(amount),
        }),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="modal-form" onSubmit={submit}>
      <div className="contribution-context">
        <span>
          <Target size={20} />
        </span>
        <div>
          <strong>{goal.name}</strong>
          <small>{money(goal.remainingAmount)} still needed</small>
        </div>
      </div>
      <Field
        label="Contribution amount"
        type="number"
        min="0.01"
        max={goal.remainingAmount}
        step="0.01"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder="5000"
        required
      />
      <small className="form-note">
        This tracks goal progress; it does not withdraw money from an account.
      </small>
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>Add contribution</SubmitButton>
      </div>
    </form>
  );
}

export default function GoalsPage({ currency }) {
  const goals = useApiData("/savings-goals", [], { initialValue: [] });
  const { notify } = useToast();
  const [form, setForm] = useState(null);
  const [contribute, setContribute] = useState(null);
  const [archive, setArchive] = useState(null);

  const archiveGoal = async () => {
    try {
      await http.post(`/savings-goals/${archive.id}/archive`, {});
      notify("Savings goal archived.");
      setArchive(null);
      goals.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Give savings a purpose"
        title="Savings goals"
        description="Turn abstract saving into visible, measurable progress."
        actions={
          <button className="button primary" onClick={() => setForm({})}>
            <Plus size={17} /> New goal
          </button>
        }
      />

      <div className="goal-summary-banner">
        <span>
          <Sparkles size={20} />
        </span>
        <div>
          <strong>Small, repeatable contributions beat vague intentions.</strong>
          <p>Update progress honestly and review the target date when your priorities change.</p>
        </div>
      </div>

      {goals.loading ? (
        <LoadingState cards={3} />
      ) : goals.error ? (
        <ErrorState message={goals.error} onRetry={goals.reload} />
      ) : goals.data.length ? (
        <div className="goals-grid">
          {goals.data.map((goal, index) => (
            <article className={`goal-card goal-tone-${index % 3}`} key={goal.id}>
              <header>
                <span className="goal-card-icon">
                  <Flag size={20} />
                </span>
                <StatusBadge
                  tone={
                    goal.status === "COMPLETED"
                      ? "positive"
                      : goal.status === "ARCHIVED"
                        ? "neutral"
                        : "warning"
                  }
                >
                  {goal.status}
                </StatusBadge>
              </header>
              <div className="goal-card-copy">
                <h2>{goal.name}</h2>
                <p>
                  <CalendarDays size={14} /> Target {shortDate(goal.targetDate)}
                </p>
              </div>
              <div className="goal-progress-number">
                <strong>{money(goal.currentAmount, currency)}</strong>
                <span>of {money(goal.targetAmount, currency)}</span>
              </div>
              <div className="progress-track large">
                <span style={{ width: `${goal.progressPercentage}%` }} />
              </div>
              <footer>
                <strong>{goal.progressPercentage}% complete</strong>
                <span>{money(goal.remainingAmount, currency)} remaining</span>
              </footer>
              {goal.status === "ACTIVE" && (
                <div className="goal-actions">
                  <button
                    className="button primary compact"
                    onClick={() => setContribute(goal)}
                  >
                    <Plus size={15} /> Add contribution
                  </button>
                  <button
                    className="icon-button"
                    onClick={() => setForm(goal)}
                    aria-label="Edit goal"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button"
                    onClick={() => setArchive(goal)}
                    aria-label="Archive goal"
                  >
                    <Archive size={16} />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Goal}
          title="No savings goals yet"
          message="Create a target for an emergency fund, education, travel or a major purchase."
          action={
            <button className="button primary" onClick={() => setForm({})}>
              <Plus size={17} /> Create your first goal
            </button>
          }
        />
      )}

      {form && (
        <Modal
          title={form.id ? "Edit savings goal" : "Create a savings goal"}
          subtitle="Set a target that is specific enough to act on."
          onClose={() => setForm(null)}
        >
          <GoalForm
            goal={form.id ? form : null}
            onCancel={() => setForm(null)}
            onSaved={() => {
              notify(form.id ? "Savings goal updated." : "Savings goal created.");
              setForm(null);
              goals.reload();
            }}
          />
        </Modal>
      )}

      {contribute && (
        <Modal
          title="Add contribution"
          subtitle="Progress cannot exceed the target amount."
          onClose={() => setContribute(null)}
        >
          <ContributionForm
            goal={contribute}
            onCancel={() => setContribute(null)}
            onSaved={() => {
              notify("Contribution added.");
              setContribute(null);
              goals.reload();
            }}
          />
        </Modal>
      )}

      {archive && (
        <ConfirmDialog
          title="Archive savings goal?"
          message={`“${archive.name}” will move out of active planning. Its recorded progress is preserved.`}
          confirmLabel="Archive goal"
          danger={false}
          onClose={() => setArchive(null)}
          onConfirm={archiveGoal}
        />
      )}
    </section>
  );
}
