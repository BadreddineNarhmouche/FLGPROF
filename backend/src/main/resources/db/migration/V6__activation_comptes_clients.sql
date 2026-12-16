ALTER TABLE account
    ADD COLUMN activated_at timestamptz;

UPDATE account
SET activated_at = created_at;

CREATE TABLE account_activation_token (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL UNIQUE REFERENCES account(id) ON DELETE CASCADE,
    token_hash varchar(64) NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_account_activation_token_expiry
    ON account_activation_token (expires_at);
