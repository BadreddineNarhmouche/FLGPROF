ALTER TABLE customer_order
    ADD COLUMN payment_method varchar(16)
        CHECK (payment_method IS NULL OR payment_method IN ('CHEQUE', 'ESPECES'));
