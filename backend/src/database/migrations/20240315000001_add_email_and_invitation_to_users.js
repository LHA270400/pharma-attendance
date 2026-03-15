/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('users', table => {
    table.string('email', 255).unique();
    table.string('invitation_token', 255).unique();
    table.timestamp('invitation_expires_at');
    // Make password_hash nullable because invited users don't have one yet
    table.string('password_hash', 255).nullable().alter();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('users', table => {
    table.string('password_hash', 255).notNullable().alter();
    table.dropColumn('invitation_expires_at');
    table.dropColumn('invitation_token');
    table.dropColumn('email');
  });
};
