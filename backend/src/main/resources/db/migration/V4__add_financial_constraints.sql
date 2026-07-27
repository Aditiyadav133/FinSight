ALTER TABLE accounts
    ADD CONSTRAINT chk_accounts_opening_balance
        CHECK (opening_balance >= 0),
    ADD CONSTRAINT chk_accounts_current_balance
        CHECK (current_balance >= 0);

ALTER TABLE transactions
    ADD CONSTRAINT chk_transactions_amount
        CHECK (amount > 0);

ALTER TABLE budgets
    ADD CONSTRAINT chk_budgets_month
        CHECK (month_number BETWEEN 1 AND 12),
    ADD CONSTRAINT chk_budgets_year
        CHECK (year_number BETWEEN 2020 AND 2200),
    ADD CONSTRAINT chk_budgets_limit
        CHECK (limit_amount > 0);

ALTER TABLE recurring_transactions
    ADD CONSTRAINT chk_recurring_amount
        CHECK (amount > 0),
    ADD CONSTRAINT chk_recurring_dates
        CHECK (end_date IS NULL OR end_date >= start_date);

ALTER TABLE savings_goals
    ADD CONSTRAINT chk_goals_target
        CHECK (target_amount > 0),
    ADD CONSTRAINT chk_goals_current
        CHECK (current_amount >= 0 AND current_amount <= target_amount);
