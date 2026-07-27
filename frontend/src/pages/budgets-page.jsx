"use client";

import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { currentPeriod, money, monthName } from "../lib/format";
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
  SubmitButton,
} from "../components/ui";

function BudgetForm({ budget, period, categories, onSaved, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    month: budget?.month || period.month,
    year: budget?.year || period.year,
    limitAmount: budget?.limitAmount || "",
    categoryId: budget?.categoryId || "",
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
        month: Number(values.month),
        year: Number(values.year),
        limitAmount: Number(values.limitAmount),
        categoryId: Number(values.categoryId),
      };
      onSaved(
        budget
          ? await http.put(`/budgets/${budget.id}`, payload)
          : await http.post("/budgets", payload),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="modal-form" onSubmit={submit}>
      <Field label="Expense category">
        <select
          name="categoryId"
          value={values.categoryId}
          onChange={update}
          required
        >
          <option value="">Choose category</option>
          {categories
            .filter((category) => category.type === "EXPENSE")
            .map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
        </select>
      </Field>
      <div className="form-grid two">
        <Field label="Month">
          <select name="month" value={values.month} onChange={update}>
            {Array.from({ length: 12 }).map((_, index) => (
              <option value={index + 1} key={index + 1}>
                {new Intl.DateTimeFormat("en-IN", { month: "long" }).format(
                  new Date(2000, index, 1),
                )}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Year"
          name="year"
          type="number"
          min="2020"
          max="2200"
          value={values.year}
          onChange={update}
        />
      </div>
      <Field
        label="Monthly limit"
        name="limitAmount"
        type="number"
        min="1"
        step="0.01"
        value={values.limitAmount}
        onChange={update}
        placeholder="12000"
        required
      />
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>
          {budget ? "Save budget" : "Create budget"}
        </SubmitButton>
      </div>
    </form>
  );
}

export default function BudgetsPage({ currency }) {
  const { notify } = useToast();
  const [period, setPeriod] = useState(currentPeriod());
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const query = `?month=${period.month}&year=${period.year}`;
  const budgets = useApiData(`/budgets${query}`, [query], { initialValue: [] });
  const categories = useApiData("/categories", [], { initialValue: [] });

  const moveMonth = (offset) => {
    const date = new Date(period.year, period.month - 1 + offset, 1);
    setPeriod({ month: date.getMonth() + 1, year: date.getFullYear() });
  };

  const remove = async () => {
    try {
      await http.delete(`/budgets/${toDelete.id}`);
      notify("Budget deleted.");
      setToDelete(null);
      budgets.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const totalLimit = (budgets.data || []).reduce(
    (sum, item) => sum + Number(item.limitAmount),
    0,
  );
  const totalSpent = (budgets.data || []).reduce(
    (sum, item) => sum + Number(item.spentAmount),
    0,
  );

  return (
    <section>
      <PageHeader
        eyebrow="Intentional spending"
        title="Monthly budgets"
        description="Budgets use actual expense transactions—never manually entered progress."
        actions={
          <button className="button primary" onClick={() => setForm({})}>
            <Plus size={17} /> Add budget
          </button>
        }
      />

      <div className="budget-overview">
        <div className="period-control">
          <button onClick={() => moveMonth(-1)} aria-label="Previous month">
            <ChevronLeft size={18} />
          </button>
          <span>{monthName(period.month, period.year)}</span>
          <button onClick={() => moveMonth(1)} aria-label="Next month">
            <ChevronRight size={18} />
          </button>
        </div>
        <div>
          <span>
            <small>Total planned</small>
            <strong>{money(totalLimit, currency)}</strong>
          </span>
          <span>
            <small>Total spent</small>
            <strong>{money(totalSpent, currency)}</strong>
          </span>
          <span>
            <small>Available</small>
            <strong>{money(Math.max(totalLimit - totalSpent, 0), currency)}</strong>
          </span>
        </div>
      </div>

      {budgets.loading ? (
        <LoadingState cards={4} />
      ) : budgets.error ? (
        <ErrorState message={budgets.error} onRetry={budgets.reload} />
      ) : budgets.data.length ? (
        <div className="budget-grid">
          {budgets.data.map((budget) => (
            <article className={budget.overspent ? "overspent" : ""} key={budget.id}>
              <header>
                <span
                  className="budget-category-icon"
                  style={{
                    background: `${budget.categoryColor}18`,
                    color: budget.categoryColor,
                  }}
                >
                  <CircleDollarSign size={20} />
                </span>
                <div>
                  <strong>{budget.categoryName}</strong>
                  <small>
                    {budget.overspent ? (
                      <>
                        <AlertTriangle size={12} /> Over budget
                      </>
                    ) : (
                      "Monthly budget"
                    )}
                  </small>
                </div>
                <span className="budget-actions">
                  <button
                    onClick={() => setForm(budget)}
                    aria-label={`Edit ${budget.categoryName} budget`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setToDelete(budget)}
                    aria-label={`Delete ${budget.categoryName} budget`}
                  >
                    <Trash2 size={15} />
                  </button>
                </span>
              </header>
              <div className="budget-amount">
                <strong>{money(budget.spentAmount, currency)}</strong>
                <span>of {money(budget.limitAmount, currency)}</span>
              </div>
              <div className="progress-track large">
                <span
                  className={budget.overspent ? "overspent" : ""}
                  style={{
                    width: `${Math.min(budget.utilizationPercentage, 100)}%`,
                    background: budget.categoryColor,
                  }}
                />
              </div>
              <footer>
                <span>{budget.utilizationPercentage}% used</span>
                <strong>{money(budget.remainingAmount, currency)} left</strong>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CircleDollarSign}
          title={`No budgets for ${monthName(period.month, period.year)}`}
          message="Create category limits to measure spending pace and detect overspending."
          action={
            <button className="button primary" onClick={() => setForm({})}>
              <Plus size={17} /> Add a budget
            </button>
          }
        />
      )}

      {form && (
        <Modal
          title={form.id ? "Edit budget" : "Create monthly budget"}
          subtitle="Only one budget is allowed per category and month."
          onClose={() => setForm(null)}
        >
          <BudgetForm
            budget={form.id ? form : null}
            period={period}
            categories={categories.data || []}
            onCancel={() => setForm(null)}
            onSaved={() => {
              notify(form.id ? "Budget updated." : "Budget created.");
              setForm(null);
              budgets.reload();
            }}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete budget?"
          message={`The ${toDelete.categoryName} limit will be removed for this month. Transactions are not affected.`}
          confirmLabel="Delete budget"
          onClose={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </section>
  );
}
