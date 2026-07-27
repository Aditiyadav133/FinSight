"use client";

import {
  Banknote,
  CreditCard,
  Landmark,
  Pencil,
  Plus,
  Smartphone,
  Trash2,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { http } from "../lib/api";
import { money } from "../lib/format";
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

const accountIcons = {
  CASH: Banknote,
  SAVINGS: Landmark,
  CURRENT: Landmark,
  SALARY: CreditCard,
  WALLET: Smartphone,
  CREDIT: CreditCard,
};

function AccountForm({ account, currency, onSaved, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    name: account?.name || "",
    type: account?.type || "SAVINGS",
    openingBalance: account?.openingBalance || "",
    currency: account?.currency || currency || "INR",
  });

  const update = (event) =>
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = {
        name: values.name,
        type: values.type,
        currency: values.currency,
        ...(account ? {} : { openingBalance: Number(values.openingBalance || 0) }),
      };
      onSaved(
        account
          ? await http.put(`/accounts/${account.id}`, payload)
          : await http.post("/accounts", payload),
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
        label="Account name"
        name="name"
        value={values.name}
        onChange={update}
        placeholder="e.g. HDFC Salary"
        required
      />
      <div className="form-grid two">
        <Field label="Account type">
          <select name="type" value={values.type} onChange={update}>
            {["CASH", "SAVINGS", "CURRENT", "SALARY", "WALLET", "CREDIT"].map(
              (type) => (
                <option value={type} key={type}>
                  {type[0] + type.slice(1).toLowerCase()}
                </option>
              ),
            )}
          </select>
        </Field>
        <Field label="Currency">
          <select name="currency" value={values.currency} onChange={update}>
            {["INR", "USD", "EUR", "GBP"].map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {!account && (
        <Field
          label="Opening balance"
          hint="This becomes the starting point for balance calculations."
          name="openingBalance"
          type="number"
          min="0"
          step="0.01"
          value={values.openingBalance}
          onChange={update}
          required
        />
      )}
      {error && <p className="form-alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <SubmitButton busy={busy}>
          {account ? "Save changes" : "Create account"}
        </SubmitButton>
      </div>
    </form>
  );
}

export default function AccountsPage({ currency }) {
  const { notify } = useToast();
  const accounts = useApiData("/accounts", [], { initialValue: [] });
  const summary = useApiData("/accounts/summary");
  const [form, setForm] = useState(null);
  const [deactivate, setDeactivate] = useState(null);

  const finish = (message) => {
    notify(message);
    setForm(null);
    accounts.reload();
    summary.reload();
  };

  const confirmDeactivate = async () => {
    try {
      await http.delete(`/accounts/${deactivate.id}`);
      notify("Account deactivated. Historical transactions remain intact.");
      setDeactivate(null);
      accounts.reload();
      summary.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  return (
    <section>
      <PageHeader
        eyebrow="Where money lives"
        title="Accounts"
        description="Balances are derived from opening values and every recorded transaction."
        actions={
          <button className="button primary" onClick={() => setForm({})}>
            <Plus size={17} /> Add account
          </button>
        }
      />

      <div className="account-summary-strip">
        <div>
          <span className="summary-icon">
            <Wallet size={22} />
          </span>
          <div>
            <small>Combined active balance</small>
            <strong>{money(summary.data?.combinedBalance, currency)}</strong>
          </div>
        </div>
        <p>
          <strong>{summary.data?.activeAccounts || 0}</strong> active accounts
        </p>
      </div>

      {accounts.loading ? (
        <LoadingState cards={3} />
      ) : accounts.error ? (
        <ErrorState message={accounts.error} onRetry={accounts.reload} />
      ) : accounts.data.length ? (
        <div className="account-grid">
          {accounts.data.map((account, index) => {
            const Icon = accountIcons[account.type] || CreditCard;
            return (
              <article
                className={`account-card account-tone-${index % 4} ${
                  account.active ? "" : "inactive"
                }`}
                key={account.id}
              >
                <header>
                  <span className="account-icon">
                    <Icon size={21} />
                  </span>
                  <div className="account-card-actions">
                    <button
                      onClick={() => setForm(account)}
                      aria-label={`Edit ${account.name}`}
                    >
                      <Pencil size={16} />
                    </button>
                    {account.active && (
                      <button
                        onClick={() => setDeactivate(account)}
                        aria-label={`Deactivate ${account.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </header>
                <div className="account-card-body">
                  <small>{account.type}</small>
                  <h2>{account.name}</h2>
                  <strong>{money(account.currentBalance, account.currency)}</strong>
                  <span>{account.active ? "Active" : "Inactive"}</span>
                </div>
                <footer>
                  <small>Opening balance</small>
                  <span>{money(account.openingBalance, account.currency)}</span>
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Wallet}
          title="Create your first account"
          message="Add a cash, bank or wallet account before recording transactions."
          action={
            <button className="button primary" onClick={() => setForm({})}>
              <Plus size={17} /> Add account
            </button>
          }
        />
      )}

      {form && (
        <Modal
          title={form.id ? "Edit account" : "Add an account"}
          subtitle={
            form.id
              ? "Opening balance stays locked to preserve history."
              : "Choose the real balance that exists before your first transaction."
          }
          onClose={() => setForm(null)}
        >
          <AccountForm
            account={form.id ? form : null}
            currency={currency}
            onCancel={() => setForm(null)}
            onSaved={() =>
              finish(form.id ? "Account updated." : "Account created.")
            }
          />
        </Modal>
      )}

      {deactivate && (
        <ConfirmDialog
          title="Deactivate account?"
          message={`“${deactivate.name}” will stop appearing in new transactions. Existing history and balance records will be preserved.`}
          confirmLabel="Deactivate"
          onClose={() => setDeactivate(null)}
          onConfirm={confirmDeactivate}
        />
      )}
    </section>
  );
}
