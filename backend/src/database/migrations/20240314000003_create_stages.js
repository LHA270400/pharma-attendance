/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`
    CREATE TABLE stages (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code        VARCHAR(20) UNIQUE NOT NULL,
      name        VARCHAR(100) NOT NULL,
      description TEXT,
      max_workers INT NOT NULL DEFAULT 10,
      min_workers INT NOT NULL DEFAULT 1,
      is_active   BOOLEAN DEFAULT true,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('stages');
};
