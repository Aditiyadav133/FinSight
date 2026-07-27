"use client";

import {
  Download,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { downloadTransactions, http } from "../lib/api";
import { useApiData } from "../hooks/use-api-data";
import { useToast } from "../state/toast-context";
import {
  ConfirmDialog,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
} from "../components/ui";
import TransactionTable from "../components/transaction-table";
import TransactionForm from "../components/transaction-form";

function paramsFrom(filters, page) {
  const params = new URLSearchParams({ page: String(page), size: "12" });
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return `?${params.toString()}`;
}

export default function TransactionsPage({ currency }) {
  const { notify } = useToast();
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({
    keyword: "",
    type: "",
    accountId: "",
    categoryId: "",
    from: "",
    to: "",
    sort: "transactionDate",
    direction: "desc",
  });
  const [draft, setDraft] = useState(filters);
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = useMemo(() => paramsFrom(filters, page), [filters, page]);
  const result = useApiData(`/transactions${query}`, [query], {
    initialValue: { content: [] },
  });
  const accounts = useApiData("/accounts", [], { initialValue: [] });
  const categories = useApiData("/categories", [], { initialValue: [] });

  const applyFilters = () => {
    setPage(0);
    setFilters(draft);
    setFiltersOpen(false);
  };

  const clearFilters = () => {
    const clean = {
      keyword: "",
      type: "",
      accountId: "",
      categoryId: "",
      from: "",
      to: "",
      sort: "transactionDate",
      direction: "desc",
    };
    setDraft(clean);
    setFilters(clean);
    setPage(0);
  };

  const remove = async () => {
    try {
      await http.delete(`/transactions/${toDelete.id}`);
      notify("Transaction deleted and account balance restored.");
      setToDelete(null);
      result.reload();
      accounts.reload();
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) =>
      value &&
      !["sort", "direction", "keyword"].includes(key),
  ).length;

  return (
    <section>
      <PageHeader
        eyebrow="Money movement"
        title="Transactions"
        description="Search, filter and manage every income and expense entry."
        actions={
          <>
            <button
              className="button secondary"
              onClick={async () => {
                try {
                  await downloadTransactions(
                    query.replace(/page=\d+&?/, "").replace(/size=\d+&?/, ""),
                  );
                  notify("CSV export downloaded.");
                } catch (error) {
                  notify(error.message, "error");
                }
              }}
            >
              <Download size={17} /> Export CSV
            </button>
            <button className="button primary" onClick={() => setForm({})}>
              <Plus size={17} /> Add transaction
            </button>
          </>
        }
      />

      <div className="toolbar-card">
        <label className="search-box">
          <Search size={18} />
          <input
            value={draft.keyword}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                keyword: event.target.value,
              }))
            }
            onKeyDown={(event) => event.key === "Enter" && applyFilters()}
            placeholder="Search description, merchant or notes"
          />
          {draft.keyword && (
            <button
              onClick={() =>
                setDraft((current) => ({ ...current, keyword: "" }))
              }
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </label>
        <button
          className={`filter-button ${filtersOpen ? "active" : ""}`}
          onClick={() => setFiltersOpen((current) => !current)}
        >
          <SlidersHorizontal size={17} /> Filters
          {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
        </button>
        <select
          className="sort-select"
          value={`${draft.sort}:${draft.direction}`}
          onChange={(event) => {
            const [sort, direction] = event.target.value.split(":");
            const next = { ...draft, sort, direction };
            setDraft(next);
            setFilters(next);
          }}
          aria-label="Sort transactions"
        >
          <option value="transactionDate:desc">Newest first</option>
          <option value="transactionDate:asc">Oldest first</option>
          <option value="amount:desc">Highest amount</option>
          <option value="amount:asc">Lowest amount</option>
          <option value="createdAt:desc">Recently added</option>
        </select>
        <button className="button dark compact" onClick={applyFilters}>
          <Search size={16} /> Search
        </button>
      </div>

      {filtersOpen && (
        <div className="filter-panel">
          <label>
            Type
            <select
              value={draft.type}
              onChange={(event) =>
                setDraft((current) => ({ ...current, type: event.target.value }))
              }
            >
              <option value="">All types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </label>
          <label>
            Account
            <select
              value={draft.accountId}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  accountId: event.target.value,
                }))
              }
            >
              <option value="">All accounts</option>
              {(accounts.data || []).map((account) => (
                <option value={account.id} key={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select
              value={draft.categoryId}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  categoryId: event.target.value,
                }))
              }
            >
              <option value="">All categories</option>
              {(categories.data || []).map((category) => (
                <option value={category.id} key={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            From
            <input
              type="date"
              value={draft.from}
              onChange={(event) =>
                setDraft((current) => ({ ...current, from: event.target.value }))
              }
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={draft.to}
              onChange={(event) =>
                setDraft((current) => ({ ...current, to: event.target.value }))
              }
            />
          </label>
          <div className="filter-actions">
            <button className="text-button" onClick={clearFilters}>
              Reset
            </button>
            <button className="button primary compact" onClick={applyFilters}>
              <Filter size={15} /> Apply
            </button>
          </div>
        </div>
      )}

      <div className="content-card table-card">
        <div className="card-heading inline">
          <div>
            <h2>All transactions</h2>
            <p>{result.data?.totalElements || 0} records in this view</p>
          </div>
        </div>
        {result.loading ? (
          <LoadingState cards={3} />
        ) : result.error ? (
          <ErrorState message={result.error} onRetry={result.reload} />
        ) : (
          <>
            <TransactionTable
              transactions={result.data?.content || []}
              currency={currency}
              onEdit={(transaction) => setForm(transaction)}
              onDelete={setToDelete}
            />
            {(result.data?.totalPages || 0) > 1 && (
              <div className="pagination">
                <button
                  disabled={result.data.first}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {result.data.page + 1} of {result.data.totalPages}
                </span>
                <button
                  disabled={result.data.last}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {form && (
        <Modal
          title={form.id ? "Edit transaction" : "Add transaction"}
          subtitle="Account balance updates immediately after saving."
          onClose={() => setForm(null)}
        >
          <TransactionForm
            transaction={form.id ? form : null}
            accounts={accounts.data || []}
            categories={categories.data || []}
            onCancel={() => setForm(null)}
            onSaved={() => {
              notify(form.id ? "Transaction updated." : "Transaction added.");
              setForm(null);
              result.reload();
              accounts.reload();
            }}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete transaction?"
          message={`This will delete “${toDelete.description}” and reverse its impact on ${toDelete.accountName}.`}
          confirmLabel="Delete transaction"
          onClose={() => setToDelete(null)}
          onConfirm={remove}
        />
      )}
    </section>
  );
}
