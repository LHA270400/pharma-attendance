/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`
    CREATE TABLE shift_registrations (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      employee_id     UUID NOT NULL REFERENCES users(id),
      week_start_date DATE NOT NULL,           
      day_of_week     INT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),  
      shift_id        UUID NOT NULL REFERENCES shifts(id),
      stage_id        UUID NOT NULL REFERENCES stages(id),
      status          VARCHAR(20) DEFAULT 'PENDING'
                        CHECK (status IN ('PENDING','APPROVED','REJECTED')),
      rejection_reason TEXT,
      registered_by   UUID REFERENCES users(id),   
      approved_by     UUID REFERENCES users(id),
      approved_at     TIMESTAMPTZ,
      created_at      TIMESTAMPTZ DEFAULT NOW(),
      updated_at      TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (employee_id, week_start_date, day_of_week)  
    );

    CREATE INDEX idx_reg_employee_week ON shift_registrations(employee_id, week_start_date);
    CREATE INDEX idx_reg_stage_date ON shift_registrations(stage_id, week_start_date, day_of_week);
    CREATE INDEX idx_reg_status ON shift_registrations(status);
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.raw(`
    DROP TABLE IF EXISTS shift_registrations;
  `);
};
