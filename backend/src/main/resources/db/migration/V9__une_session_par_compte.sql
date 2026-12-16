DELETE FROM account_session ancienne
USING account_session recente
WHERE ancienne.account_id = recente.account_id
  AND (
      ancienne.created_at < recente.created_at
      OR (ancienne.created_at = recente.created_at AND ancienne.id < recente.id)
  );

CREATE UNIQUE INDEX uk_account_session_account
    ON account_session (account_id);
