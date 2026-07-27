"use client";

import { compactMoney } from "../lib/format";

export function TrendChart({ data = [] }) {
  const max = Math.max(
    1,
    ...data.flatMap((item) => [Number(item.income), Number(item.expense)]),
  );
  return (
    <div className="trend-chart" aria-label="Income and expense trend">
      <div className="chart-y-axis">
        <span>{compactMoney(max)}</span>
        <span>{compactMoney(max / 2)}</span>
        <span>₹0</span>
      </div>
      <div className="bar-field">
        <i className="grid-line one" />
        <i className="grid-line two" />
        {data.map((item) => (
          <div className="bar-group" key={item.label}>
            <div className="bars">
              <span
                className="bar income"
                style={{ height: `${(Number(item.income) / max) * 100}%` }}
                title={`Income ${compactMoney(item.income)}`}
              />
              <span
                className="bar expense"
                style={{ height: `${(Number(item.expense) / max) * 100}%` }}
                title={`Expense ${compactMoney(item.expense)}`}
              />
            </div>
            <small>{item.label}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({ items = [] }) {
  const segments = items.reduce(
    (state, item) => ({
      cursor: state.cursor + item.percentage,
      values: [
        ...state.values,
        `${item.color} ${state.cursor}% ${state.cursor + item.percentage}%`,
      ],
    }),
    { cursor: 0, values: [] },
  ).values;
  const background = segments.length
    ? `conic-gradient(${segments.join(",")})`
    : "conic-gradient(var(--border) 0 100%)";
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background }}>
        <div>
          <strong>{items.length}</strong>
          <small>categories</small>
        </div>
      </div>
      <div className="donut-legend">
        {items.slice(0, 5).map((item) => (
          <div key={item.name}>
            <span style={{ background: item.color }} />
            <p>
              <strong>{item.name}</strong>
              <small>{item.percentage}%</small>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
