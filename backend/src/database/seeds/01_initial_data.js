const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries in reverse order
  await knex('audit_logs').del();
  await knex('attendance_logs').del();
  await knex('shift_registrations').del();
  await knex('stages').del();
  await knex('shifts').del();
  await knex('users').del();

  const passwordHash = await bcrypt.hash('123456', 10);

  // Insert users
  const adminAndSupervisor = await knex('users').insert([
    { employee_code: 'SA001', full_name: 'System Admin', password_hash: passwordHash, role: 'SYS_ADMIN' },
    { employee_code: 'HR001', full_name: 'HR Manager', password_hash: passwordHash, role: 'HR_ADMIN' },
    { employee_code: 'SP001', full_name: 'Tran Van Sup', password_hash: passwordHash, role: 'SUPERVISOR', department: 'Tổ 1' }
  ]).returning('*');

  const supervisorId = adminAndSupervisor.find(u => u.role === 'SUPERVISOR').id;

  // Insert Workers
  await knex('users').insert([
    { employee_code: 'WK001', full_name: 'Nguyen Van A', password_hash: passwordHash, role: 'WORKER', department: 'Tổ 1', supervisor_id: supervisorId },
    { employee_code: 'WK002', full_name: 'Le Thi B', password_hash: passwordHash, role: 'WORKER', department: 'Tổ 1', supervisor_id: supervisorId },
    { employee_code: 'WK003', full_name: 'Pham Van C', password_hash: passwordHash, role: 'WORKER', department: 'Tổ 1', supervisor_id: supervisorId }
  ]);

  // Insert Shifts
  await knex('shifts').insert([
    { name: 'Ca sáng', start_time: '06:00:00', end_time: '14:00:00' },
    { name: 'Ca chiều', start_time: '14:00:00', end_time: '22:00:00' },
    { name: 'Ca đêm', start_time: '22:00:00', end_time: '06:00:00', is_overnight: true }
  ]);

  // Insert Stages
  await knex('stages').insert([
    { code: 'DG', name: 'Đóng gói', max_workers: 10, min_workers: 3 },
    { code: 'KT', name: 'Kiểm tra chất lượng', max_workers: 5, min_workers: 2 },
    { code: 'SX', name: 'Pha chế', max_workers: 20, min_workers: 10 }
  ]);
};
