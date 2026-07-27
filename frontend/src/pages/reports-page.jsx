"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  Download,
  Landmark,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DonutChart, TrendChart } from "../components/charts";
import TransactionTable from "../components/transaction-table";
import { ErrorState, LoadingState, PageHeader } from "../components/ui";
import { downloadTransactions } from "../lib/api";
import { money, todayIso } from "../lib/format";
import { useApiData } from "../hooks/use-api-data";
import { useToast } from "../state/toast-context";

function initialRange() {
  const today = new Date();
  return {
    from: `${today.getFullYear()}-01-01`,
    to: todayIso(),
  };
}

export default function ReportsPage({ currency }) {
  const { notify } = useToast();
  const [draft, setDraft] = useState(initialRange());
  const [range, setRange] = useState(initialRange());
  const query = useMemo(
    () => `?from=${range.from}&to=${range.to}`,
    [range],
  );
  const report = useApiData(`/reports/summary${query}`, [query]);

  const apply = () => {
    if (!draft.from || !draft.to || draft.to < draft.from) {
      notify("Choose a valid date range.", "error");
      return;
    }
    setRange(draft);
  };

  return (
    <section>
      <PageHeader
        eyebrow="Patterns over time"
        title="Reports & analytics"
        description="Compare cash flow, category concentration and account activity for any period."
        actions={
          <button
            className="button secondary"
            onClick={async () => {
              try {
                await downloadTransactions(query);
                notify("Filtered report data exported as CSV.");
              } catch (error) {
                notify(error.message, "error");
              }
            }}
          >
            <Download size={17} /> Export period
          </button>
        }
      />

      <div className="report-range">
        <span>
          <CalendarRange size={20} />
        </span>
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
        <button className="button dark" onClick={apply}>
          Update report
        </button>
      </div>

      {report.loading ? (
        <>
          <LoadingState cards={3} />
          <LoadingState cards={2} />
        </>
      ) : report.error ? (
        <ErrorState message={report.error} onRetry={report.reload} />
      ) : (
        <>
          <div className="report-metrics">
            <article>
              <span className="positive">
                <ArrowDownRight size={18} />
              </span>
              <div>
                <small>Total income</small>
                <strong>{money(report.data.totalIncome, currency)}</strong>
              </div>
            </article>
            <article>
              <span className="negative">
                <ArrowUpRight size={18} />
              </span>
              <div>
                <small>Total expense</small>
                <strong>{money(report.data.totalExpense, currency)}</strong>
              </div>
            </article>
            <article>
              <span className="neutral">
                <Wallet size={18} />
              </span>
              <div>
                <small>Net savings</small>
                <strong>{money(report.data.netSavings, currency)}</strong>
              </div>
            </article>
          </div>

          <div className="reports-grid">
            <article className="content-card chart-card report-trend">
              <div className="card-heading">
                <span className="eyebrow">CASH-FLOW TREND</span>
                <h2>Income vs expense</h2>
              </div>
              <TrendChart data={report.data.trend} />
            </article>
            <article className="content-card chart-card">
              <div className="card-heading">
                <span className="eyebrow">CATEGORY DISTRIBUTION</span>
                <h2>Where spending went</h2>
              </div>
              <DonutChart items={report.data.expenseByCategory} />
            </article>
            <article className="content-card account-breakdown">
              <div className="card-heading">
                <span className="eyebrow">ACCOUNT VIEW</span>
                <h2>Movement by account</h2>
              </div>
              <div className="account-breakdown-list">
                {report.data.accountBreakdown.map((account) => {
                  const total =
                    Number(account.income) + Number(account.expense) || 1;
                  return (
                    <div key={account.name}>
                      <span className="breakdown-icon">
                        <Landmark size={18} />
                      </span>
                      <div>
                        <header>
                          <strong>{account.name}</strong>
                          <small>{money(total, currency)} moved</small>
                        </header>
                        <div className="split-bar">
                          <span
                            style={{
                              width: `${(Number(account.income) / total) * 100}%`,
                            }}
                          />
                          <i
                            style={{
                              width: `${(Number(account.expense) / total) * 100}%`,
                            }}
                          />
                        </div>
                        <footer>
                          <small>In {money(account.income, currency)}</small>
                          <small>Out {money(account.expense, currency)}</small>
                        </footer>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
            <article className="content-card table-card report-highest">
              <div className="card-heading">
                <span className="eyebrow">LARGEST OUTFLOWS</span>
                <h2>Highest-value expenses</h2>
              </div>
              <TransactionTable
                transactions={report.data.highestTransactions}
                currency={currency}
                compact
              />
            </article>
          </div>
        </>
      )}
    </section>
  );
}
