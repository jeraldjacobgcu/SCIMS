CREATE TABLE app_users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    CONSTRAINT chk_user_role CHECK (role IN ('ADMIN', 'USER'))
);

ALTER TABLE inventory_transactions ADD COLUMN recorded_by_user_id BIGINT NULL;
ALTER TABLE inventory_transactions ADD CONSTRAINT fk_transaction_user
    FOREIGN KEY (recorded_by_user_id) REFERENCES app_users(id);
CREATE INDEX idx_users_enabled_role ON app_users(enabled, role);
CREATE INDEX idx_transactions_user_time ON inventory_transactions(recorded_by_user_id, occurred_at);
