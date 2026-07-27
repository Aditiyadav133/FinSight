"use client";

import { useMemo, useState } from "react";
import { Field, SubmitButton } from "./ui";
import { todayIso } from "../lib/format";
import { http } from "../lib/api";

export default function TransactionForm({
  transaction,
  accounts,
  categories,
  onSaved,
  onCancel,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    type: transaction?.type || "EXPENSE",
    amount: transaction?.amount || "",
    transactionDate: transaction?.transactionDate || todayIso(),
    description: transaction?.description || "",
    merchant: transaction?.merchant || "",
    notes: transaction?.notes || "",
    accountId: transaction?.accountId || accounts.find((item) => item.active)?.id || "",
    categoryId: transaction?.categoryId || "",
  });

  const visibleCategories = useMemo(
    () => categories.filter((category) => category.type === values.type),
    [categories, values.type],
  );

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
    setError("");
    if (
      !values.amount ||
      Number(values.amount) <= 0 ||
      !values.description.trim() ||
      !values.accountId ||
      !values.categoryId
    ) {
      setError("Complete the amount, description, account and category.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        ...values,
        amount: Number(values.amount),
        accountId: Number(values.accountId),
        categoryId: Number(values.categoryId),
      };
      const saved = transaction
        ? await http.put(`/transactions/${transaction.id}`, payload)
        : await http.post("/transactions", payload);
      onSaved(saved);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="modal-form" onSubmit={submit}>
      <div className="segmented-control" role="group" aria-label="Transaction type">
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
      <div className="form-grid two">
        <Field
          label="Amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={values.amount}
          onChange={update}
          placeholder="0.00"
          required
        />
        <Field
          label="Date"
          name="transactionDate"
          type="date"
          value={values.transactionDate}
          onChange={update}
          required
        />
      </div>
      <Field
        label="Description"
        name="description"
        value={values.description}
        onChange={update}
        placeholder="What was this for?"
        maxLength={180}
        required
      />
      <div className="form-grid two">
        <Field label="Account">
          <select name="accountId" value={values.accountId} onChange={update} required>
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
          <select
            name="categoryId"
            value={values.categoryId}
            onChange={update}
            required
          >
            <option value="">Select category</option>
            {visibleCategories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field
        label={values.type === "EXPENSE" ? "Merchant" : "Source"}
        name="merchant"
        value={values.merchant}
        onChange={update}
        placeholder={values.type === "EXPENSE" ? "Optional merchant" : "Optional source"}
        maxLength={120}
      />
      <Field
        as="textarea"
        label="Notes"
        name="notes"
        value={values.notes}
        onChange={update}
        placeholder="Optional context"
        rows={3}
        maxLength={500}
      />
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>
          {transaction ? "Save changes" : "Add transaction"}
        </SubmitButton>
      </div>
    </form>
  );
}
