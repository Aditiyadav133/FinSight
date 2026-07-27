"use client";

import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Lightbulb,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { useApiData } from "../hooks/use-api-data";
import {
  currentPeriod,
  money,
  monthName,
} from "../lib/format";
import { useAuth } from "../state/auth-context";
import { useToast } from "../state/toast-context";
import { DonutChart, TrendChart } from "../components/charts";
import TransactionTable from "../components/transaction-table";
import TransactionForm from "../components/transaction-form";
import {
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
} from "../components/ui";

export default function DashboardPage({ onNavigate }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [period, setPeriod] = useState(currentPeriod());
  const [quickAdd, setQuickAdd] = useState(false);
  const query = `?month=${period.month}&year=${period.year}`;
  const dashboard = useApiData(`/dashboard${query}`, [query]);
  const accounts = useApiData("/accounts", [], { initialValue: [] });
  const categories = useApiData("/categories", [], { initialValue: [] });

  const moveMonth = (offset) => {
    const date = new Date(period.year, period.month - 1 + offset, 1);
    setPeriod({ month: date.getMonth() + 1, year: date.getFullYear() });
  };

  if (dashboard.loading) {
    return (
      <section>
        <PageHeader title="Overview" description="Loading your financial picture…" />
        <LoadingState cards={4} />
        <LoadingState cards={2} />
      </section>
    );
  }

  if (dashboard.error) {
    return (
      <section>
        <PageHeader title="Overview" />
        <ErrorState message={dashboard.error} onRetry={dashboard.reload} />
      </section>
    );
  }

  const data = dashboard.data;
  const cards = [
    {
      label: "Total balance",
      value: data.combinedBalance,
      icon: Wallet,
      tone: "slate",
      context: "Across active accounts",
    },
    {
      label: "Monthly income",
      value: data.totalIncome,
      icon: TrendingUp,
      tone: "green",
      change: data.incomeChangePercentage,
    },
    {
      label: "Monthly expense",
      value: data.totalExpense,
      icon: TrendingDown,
      tone: "orange",
      change: data.expenseChangePercentage,
    },
    {
      label: "Net savings",
      value: data.netSavings,
      icon: CircleDollarSign,
      tone: "blue",
      context:
        Number(data.netSavings) >= 0 ? "Positive cash flow" : "Expenses exceed income",
    },
  ];

  return (
    <section>
      <PageHeader
        eyebrow={monthName(period.month, period.year)}
        title={`Good ${greeting()}, ${user.fullName.split(" ")[0]}`}
        description="Here’s the clearest view of your money right now."
        actions={
          <button className="button primary" onClick={() => setQuickAdd(true)}>
            <Plus size={17} /> Add transaction
          </button>
        }
      />

      <div className="period-control">
        <button onClick={() => moveMonth(-1)} aria-label="Previous month">
          <ChevronLeft size={18} />
        </button>
        <span>{monthName(period.month, period.year)}</span>
        <button onClick={() => moveMonth(1)} aria-label="Next month">
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="metric-grid">
        {cards.map(({ label, value, icon: Icon, tone, change, context }) => (
          <article className={`metric-card ${tone}`} key={label}>
            <div className="metric-card-top">
              <span>{label}</span>
              <i>
                <Icon size={19} />
              </i>
            </div>
            <strong>{money(value, user.preferredCurrency)}</strong>
            {change !== undefined ? (
              <small className={Number(change) >= 0 ? "up" : "down"}>
                {Number(change) >= 0 ? (
                  <ArrowUpRight size={14} />
                ) : (
                  <ArrowDownRight size={14} />
                )}
                {Math.abs(Number(change))}% from last month
              </small>
            ) : (
              <small>{context}</small>
            )}
          </article>
        ))}
      </div>

      <div className="dashboard-grid">
        <article className="content-card chart-card cash-flow-card">
          <div className="card-heading inline">
            <div>
              <span className="eyebrow">6-MONTH VIEW</span>
              <h2>Income vs expense</h2>
            </div>
            <div className="chart-key">
              <span className="income">Income</span>
              <span className="expense">Expense</span>
            </div>
          </div>
          <TrendChart data={data.trend} />
        </article>

        <article className="content-card chart-card category-card">
          <div className="card-heading">
            <span className="eyebrow">THIS MONTH</span>
            <h2>Expense mix</h2>
          </div>
          <DonutChart items={data.expenseByCategory} />
        </article>

        <article className="content-card table-card recent-card">
          <div className="card-heading inline">
            <div>
              <span className="eyebrow">LATEST ACTIVITY</span>
              <h2>Recent transactions</h2>
            </div>
            <button className="text-link" onClick={() => onNavigate("transactions")}>
              View all <ArrowRight size={15} />
            </button>
          </div>
          <TransactionTable
            transactions={data.recentTransactions}
            currency={user.preferredCurrency}
            compact
          />
        </article>

        <article className="content-card budget-pulse-card">
          <div className="card-heading inline">
            <div>
              <span className="eyebrow">SPENDING GUARDRAILS</span>
              <h2>Budget pulse</h2>
            </div>
            <button className="icon-link" onClick={() => onNavigate("budgets")}>
              <ArrowRight size={17} />
            </button>
          </div>
          {data.budgets.length ? (
            <div className="budget-list">
              {data.budgets.slice(0, 4).map((budget) => (
                <div key={budget.id}>
                  <header>
                    <span>
                      <i style={{ background: budget.categoryColor }} />
                      {budget.categoryName}
                    </span>
                    <strong>{budget.utilizationPercentage}%</strong>
                  </header>
                  <div className="progress-track">
                    <span
                      className={budget.overspent ? "overspent" : ""}
                      style={{
                        width: `${Math.min(budget.utilizationPercentage, 100)}%`,
                        background: budget.categoryColor,
                      }}
                    />
                  </div>
                  <small>
                    {money(budget.spentAmount)} of {money(budget.limitAmount)}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <button className="budget-empty" onClick={() => onNavigate("budgets")}>
              <CreditCard size={20} />
              <span>
                <strong>Add your first monthly budget</strong>
                <small>Create a practical spending limit by category.</small>
              </span>
              <ArrowRight size={17} />
            </button>
          )}
        </article>

        <article className="content-card insight-card">
          <div className="insight-heading">
            <span>
              <Sparkles size={20} />
            </span>
            <div>
              <small>FINANCIAL SIGNALS</small>
              <h2>Smart insights</h2>
            </div>
          </div>
          <div className="insight-list">
            {data.insights.map((insight, index) => (
              <div className={`insight ${insight.level}`} key={`${insight.title}-${index}`}>
                <Lightbulb size={17} />
                <div>
                  <strong>{insight.title}</strong>
                  <p>{insight.message}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="content-card goals-snapshot">
          <div className="card-heading inline">
            <div>
              <span className="eyebrow">FUTURE YOU</span>
              <h2>Savings goals</h2>
            </div>
            <button className="icon-link" onClick={() => onNavigate("goals")}>
              <ArrowRight size={17} />
            </button>
          </div>
          {data.savingsGoals.length ? (
            <div className="goal-mini-list">
              {data.savingsGoals.slice(0, 3).map((goal) => (
                <div key={goal.id}>
                  <span
                    className="goal-ring"
                    style={{
                      background: `conic-gradient(var(--accent) ${goal.progressPercentage}%, var(--soft-green) 0)`,
                    }}
                  >
                    <i>{goal.progressPercentage}%</i>
                  </span>
                  <div>
                    <strong>{goal.name}</strong>
                    <small>
                      {money(goal.currentAmount)} of {money(goal.targetAmount)}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <button className="budget-empty" onClick={() => onNavigate("goals")}>
              <Wallet size={20} />
              <span>
                <strong>Create a savings goal</strong>
                <small>Give your monthly surplus a destination.</small>
              </span>
              <ArrowRight size={17} />
            </button>
          )}
        </article>
      </div>

      {quickAdd && (
        <Modal
          title="Quick add transaction"
          subtitle="FinSight will update the selected account instantly."
          onClose={() => setQuickAdd(false)}
        >
          <TransactionForm
            accounts={accounts.data || []}
            categories={categories.data || []}
            onCancel={() => setQuickAdd(false)}
            onSaved={() => {
              notify("Transaction added and dashboard refreshed.");
              setQuickAdd(false);
              dashboard.reload();
              accounts.reload();
            }}
          />
        </Modal>
      )}
    </section>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
