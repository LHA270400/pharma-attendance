/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`
    CREATE TABLE audit_logs (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id     UUID REFERENCES users(id),
      action      VARCHAR(50) NOT NULL,    
      table_name  VARCHAR(50) NOT NULL,
      record_id   UUID,
      old_value   JSONB,
      new_value   JSONB,
      ip_address  VARCHAR(45),
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.raw(`
    DROP TABLE IF EXISTS audit_logs;
  `);
};
