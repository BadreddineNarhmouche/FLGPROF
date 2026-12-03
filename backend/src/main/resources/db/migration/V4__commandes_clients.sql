CREATE TABLE customer_order (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES account(id),
    telephone varchar(40) NOT NULL,
    delivery_address varchar(500) NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_item (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES customer_order(id) ON DELETE CASCADE,
    reference_casak varchar(80) NOT NULL,
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_customer_order_account_created ON customer_order (account_id, created_at DESC);
CREATE INDEX idx_customer_order_created ON customer_order (created_at DESC);
CREATE INDEX idx_order_item_order ON order_item (order_id);
