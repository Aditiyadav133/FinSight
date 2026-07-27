CREATE INDEX idx_accounts_user_active
    ON accounts (user_id, active);

CREATE INDEX idx_categories_user_active
    ON categories (user_id, active);

CREATE INDEX idx_budgets_user_period
    ON budgets (user_id, year_number, month_number);

CREATE INDEX idx_goals_user_status_date
    ON savings_goals (user_id, status, target_date);

CREATE INDEX idx_recurring_due
    ON recurring_transactions (active, next_execution_date);
