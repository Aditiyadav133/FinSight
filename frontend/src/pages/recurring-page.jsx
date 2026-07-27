"use client";

import {
  CalendarClock,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCcw,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { money, shortDate, todayIso } from "../lib/format";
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

function RecurringForm({ item, accounts, categories, onSaved, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    type: item?.type || "EXPENSE",
    amount: item?.amount || "",
    description: item?.description || "",
    accountId: item?.accountId || accounts.find((account) => account.active)?.id || "",
    categoryId: item?.categoryId || "",
    frequency: item?.frequency || "MONTHLY",
    startDate: item?.startDate || todayIso(),
    endDate: item?.endDate || "",
  });
  const update = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "type" ? { categoryId: "" } : {}),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...values,
        amount: Number(values.amount),
        accountId: Number(values.accountId),
        categoryId: Number(values.categoryId),
        endDate: values.endDate || null,
      };
      onSaved(
        item
          ? await http.put(`/recurring/${item.id}`, payload)
          : await http.post("/recurring", payload),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="modal-form" onSubmit={submit}>
      <div className="segmented-control">
        {["EXPENSE", "INCOME"].map((type) => (
          <button
            type="button"
            key={type}
            className={values.type === type ? "active" : ""}
            onClick={() =>
              setValues((current) => ({ ...current, type, categoryId: "" }))
            }
          >
            {type === "EXPENSE" ? "Expense" : "Income"}
          </button>
        ))}
      </div>
      <Field
        label="Description"
        name="description"
        value={values.description}
        onChange={update}
        placeholder="e.g. Broadband subscription"
        required
      />
      <div className="form-grid two">
        <Field
          label="Amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={values.amount}
          onChange={update}
          required
        />
        <Field label="Frequency">
          <select name="frequency" value={values.frequency} onChange={update}>
            {["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].map((frequency) => (
              <option value={frequency} key={frequency}>
                {frequency[0] + frequency.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="form-grid two">
        <Field label="Account">
          <select name="accountId" value={values.accountId} onChange={update}>
            <option value="">Select account</option>
            {accounts
              .filter((account) => account.active)
              .map((account) => (
                <option value={account.id} key={account.id}>
                  {account.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Category">
          <select name="categoryId" value={values.categoryId} onChange={update}>
            <option value="">Select category</option>
            {categories
              .filter((category) => category.type === values.type)
              .map((category) => (
                <option value={category.id} key={category.id}>
                  {category.name}
                </option>
              ))}
          </select>
        </Field>
      </div>
      <div className="form-grid two">
        <Field
          label="Start date"
          name="startDate"
          type="date"
          value={values.startDate}
          onChange={update}
        />
        <Field
          label="End date"
          hint="Optional"
          name="endDate"
          type="date"
          value={values.endDate}
          onChange={update}
        />
      </div>
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>
          {item ? "Save schedule" : "Create schedule"}
        </SubmitButton>
      </div>
    </form>
  );
}

export default function RecurringPage({ currency }) {
  const { notify } = useToast();
  const recurring = useApiData("/recurring", [], { initialValue: [] });
  const accounts = useApiData("/accounts", [], { initialValue: [] });
  const categories = useApiData("/categories", [], { initialValue: [] });
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const toggle = async (item) => {
    try {
      await http.post(`/recurring/${item.id}/toggle`, {});
      notify(item.active ? "Recurring item paused." : "Recurring item resumed.");
      recurring.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const remove = async () => {
    try {
      await http.delete(`/recurring/${toDelete.id}`);
      notify("Recurring schedule deactivated.");
      setToDelete(null);
      recurring.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Automated entries"
        title="Recurring transactions"
        description="Due occurrences are processed once and protected against duplicate generation."
        actions={
          <button className="button primary" onClick={() => setForm({})}>
            <Plus size={17} /> Add recurring
          </button>
        }
      />

      {recurring.loading ? (
        <LoadingState cards={3} />
      ) : recurring.error ? (
        <ErrorState message={recurring.error} onRetry={recurring.reload} />
      ) : recurring.data.length ? (
        <div className="recurring-list">
          {recurring.data.map((item) => (
            <article className={!item.active ? "paused" : ""} key={item.id}>
              <span className={`recurring-icon ${item.type.toLowerCase()}`}>
                <RefreshCcw size={20} />
              </span>
              <div className="recurring-main">
                <header>
                  <div>
                    <h2>{item.description}</h2>
                    <p>
                      {item.accountName} · {item.categoryName}
                    </p>
                  </div>
                  <strong className={item.type === "INCOME" ? "positive" : "negative"}>
                    {item.type === "INCOME" ? "+" : "−"}
                    {money(item.amount, currency)}
                  </strong>
                </header>
                <footer>
                  <span>
                    <CalendarClock size={14} /> {item.frequency.toLowerCase()}
                  </span>
                  <span>Next: {shortDate(item.nextExecutionDate)}</span>
                  <StatusBadge tone={item.active ? "positive" : "warning"}>
                    {item.active ? "Active" : "Paused"}
                  </StatusBadge>
                </footer>
              </div>
              <div className="recurring-actions">
                <button onClick={() => toggle(item)} aria-label={item.active ? "Pause" : "Resume"}>
                  {item.active ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button onClick={() => setForm(item)} aria-label="Edit">
                  <Pencil size={16} />
                </button>
                <button onClick={() => setToDelete(item)} aria-label="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={RefreshCcw}
          title="No recurring transactions"
          message="Automate predictable salary, rent, subscriptions and other repeated entries."
          action={
            <button className="button primary" onClick={() => setForm({})}>
              <Plus size={17} /> Create schedule
            </button>
          }
        />
      )}

      {form && (
        <Modal
          title={form.id ? "Edit recurring transaction" : "Add recurring transaction"}
          subtitle="The next due date is advanced only after a successful occurrence."
          onClose={() => setForm(null)}
        >
          <RecurringForm
            item={form.id ? form : null}
            accounts={accounts.data || []}
            categories={categories.data || []}
            onCancel={() => setForm(null)}
            onSaved={() => {
              notify(form.id ? "Recurring schedule updated." : "Recurring schedule created.");
              setForm(null);
              recurring.reload();
            }}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Deactivate recurring transaction?"
          message={`Future occurrences of “${toDelete.description}” will stop. Transactions already created are unchanged.`}
          confirmLabel="Deactivate"
          onClose={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </section>
  );
}
