"use client";

import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { money, shortDate } from "../lib/format";
import { EmptyState, StatusBadge } from "./ui";

export default function TransactionTable({
  transactions = [],
  currency = "INR",
  onEdit,
  onDelete,
  compact = false,
}) {
  if (!transactions.length) {
    return (
      <EmptyState
        title="No transactions found"
        message="Add a transaction or adjust your filters to see results here."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className={`data-table ${compact ? "compact" : ""}`}>
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            {!compact && <th>Account</th>}
            <th>Date</th>
            <th className="amount-column">Amount</th>
            {(onEdit || onDelete) && <th aria-label="Actions" />}
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const income = transaction.type === "INCOME";
            return (
              <tr key={transaction.id}>
                <td>
                  <div className="transaction-title">
                    <span className={income ? "income" : "expense"}>
                      {income ? (
                        <ArrowDownLeft size={17} />
                      ) : (
                        <ArrowUpRight size={17} />
                      )}
                    </span>
                    <div>
                      <strong>{transaction.description}</strong>
                      <small>{transaction.merchant || transaction.type}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <StatusBadge>
                    <i style={{ background: transaction.categoryColor }} />
                    {transaction.categoryName}
                  </StatusBadge>
                </td>
                {!compact && <td>{transaction.accountName}</td>}
                <td>{shortDate(transaction.transactionDate)}</td>
                <td className={`amount-column ${income ? "positive" : "negative"}`}>
                  {income ? "+" : "−"}
                  {money(transaction.amount, currency)}
                </td>
                {(onEdit || onDelete) && (
                  <td>
                    <div className="row-actions">
                      {onEdit && (
                        <button
                          aria-label={`Edit ${transaction.description}`}
                          onClick={() => onEdit(transaction)}
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          className="delete"
                          aria-label={`Delete ${transaction.description}`}
                          onClick={() => onDelete(transaction)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
