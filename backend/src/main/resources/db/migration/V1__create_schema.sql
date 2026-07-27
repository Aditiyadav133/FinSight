CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    preferred_currency CHAR(3) NOT NULL DEFAULT 'INR',
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL
);

CREATE TABLE accounts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(30) NOT NULL,
    opening_balance DECIMAL(19,2) NOT NULL,
    current_balance DECIMAL(19,2) NOT NULL,
    currency CHAR(3) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_account_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(80) NOT NULL,
    type VARCHAR(20) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    color VARCHAR(20) NOT NULL,
    system_category BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    user_id BIGINT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_category_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT uq_category_name_type_user UNIQUE (name, type, user_id)
);

CREATE TABLE recurring_transactions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(19,2) NOT NULL,
    description VARCHAR(180) NOT NULL,
    frequency VARCHAR(20) NOT NULL,
    start_date DATE NOT NULL,
    next_execution_date DATE NOT NULL,
    end_date DATE NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    account_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_recurring_account FOREIGN KEY (account_id) REFERENCES accounts(id),
    CONSTRAINT fk_recurring_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_recurring_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE transactions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(19,2) NOT NULL,
    transaction_date DATE NOT NULL,
    description VARCHAR(180) NOT NULL,
    merchant VARCHAR(120),
    notes VARCHAR(500),
    account_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    recurring_transaction_id BIGINT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_transaction_account FOREIGN KEY (account_id) REFERENCES accounts(id),
    CONSTRAINT fk_transaction_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_transaction_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_transaction_recurring FOREIGN KEY (recurring_transaction_id) REFERENCES recurring_transactions(id),
    INDEX idx_transaction_user_date (user_id, transaction_date),
    INDEX idx_transaction_filters (user_id, type, account_id, category_id)
);

CREATE TABLE budgets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    month_number INT NOT NULL,
    year_number INT NOT NULL,
    limit_amount DECIMAL(19,2) NOT NULL,
    category_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_budget_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_budget_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT uq_budget_period UNIQUE (user_id, category_id, month_number, year_number)
);

CREATE TABLE savings_goals (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    target_amount DECIMAL(19,2) NOT NULL,
    current_amount DECIMAL(19,2) NOT NULL DEFAULT 0,
    target_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_goal_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE recurring_executions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    recurring_transaction_id BIGINT NOT NULL,
    scheduled_date DATE NOT NULL,
    transaction_id BIGINT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT fk_execution_recurring FOREIGN KEY (recurring_transaction_id) REFERENCES recurring_transactions(id),
    CONSTRAINT fk_execution_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(id),
    CONSTRAINT uq_recurring_occurrence UNIQUE (recurring_transaction_id, scheduled_date)
);

CREATE TABLE audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id BIGINT NULL,
    user_id BIGINT NULL,
    event_time TIMESTAMP(6) NOT NULL,
    summary VARCHAR(500),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_audit_time (event_time)
);

INSERT INTO categories
    (name, type, icon, color, system_category, active, user_id, created_at, updated_at)
VALUES
    ('Salary', 'INCOME', 'briefcase', '#16A34A', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Freelance', 'INCOME', 'laptop', '#0EA5E9', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Food & Dining', 'EXPENSE', 'utensils', '#F97316', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Transport', 'EXPENSE', 'car', '#8B5CF6', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Shopping', 'EXPENSE', 'shopping-bag', '#EC4899', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Utilities', 'EXPENSE', 'zap', '#EAB308', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Health', 'EXPENSE', 'heart-pulse', '#EF4444', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
    ('Education', 'EXPENSE', 'graduation-cap', '#2563EB', TRUE, TRUE, NULL, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
