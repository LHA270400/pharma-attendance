/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`
    CREATE TABLE attendance_logs (
      id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      shift_registration_id UUID NOT NULL REFERENCES shift_registrations(id),
      checkin_time          TIMESTAMPTZ,
      checkout_time         TIMESTAMPTZ,
      status                VARCHAR(20) DEFAULT 'PENDING'
                              CHECK (status IN ('PENDING','CHECKED_IN','CHECKED_OUT','ABSENT')),
      marked_by             UUID NOT NULL REFERENCES users(id),
      notes                 TEXT,
      created_at            TIMESTAMPTZ DEFAULT NOW(),
      updated_at            TIMESTAMPTZ DEFAULT NOW()
    );
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('attendance_logs');
};
