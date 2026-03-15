const db = require('../../config/database');

exports.getWeeklyRegistrations = async (userId, weekStartDate) => {
  return db('shift_registrations')
    .join('shifts', 'shift_registrations.shift_id', 'shifts.id')
    .join('stages', 'shift_registrations.stage_id', 'stages.id')
    .select('shift_registrations.*', 'shifts.name as shift_name', 'stages.name as stage_name')
    .where('employee_id', userId)
    .andWhere('week_start_date', weekStartDate)
    .orderBy('day_of_week', 'asc');
};

exports.submitWeeklyRegistration = async (employeeId, registeredBy, weekStartDate, days) => {
  // `days` is an array: [{ day_of_week, shift_id, stage_id, day_off: boolean }]
  return db.transaction(async (trx) => {
    // 1. Get current registrations for this week
    const existingRegs = await trx('shift_registrations')
      .where({ employee_id: employeeId, week_start_date: weekStartDate });

    const approvedDays = existingRegs
      .filter(r => r.status === 'APPROVED')
      .map(r => r.day_of_week);

    // 2. Delete existing NON-APPROVED registrations for this week
    await trx('shift_registrations')
      .where({ employee_id: employeeId, week_start_date: weekStartDate })
      .andWhere('status', '!=', 'APPROVED')
      .del();

    // 3. Prepare new inserts, skipping days that already have APPROVED status
    const inserts = [];
    for (const day of days) {
      // Skip if this day is already APPROVED (safety check)
      if (approvedDays.includes(day.day_of_week)) {
        continue;
      }

      if (!day.day_off) {
        inserts.push({
          employee_id: employeeId,
          week_start_date: weekStartDate,
          day_of_week: day.day_of_week,
          shift_id: day.shift_id,
          stage_id: day.stage_id,
          registered_by: registeredBy,
          status: 'PENDING'
        });
      }
    }

    if (inserts.length > 0) {
      await trx('shift_registrations').insert(inserts);
    }
  });
};

exports.getTeamRegistrations = async (supervisorId, weekStartDate, status) => {
  const query = db('shift_registrations')
    .join('users', 'shift_registrations.employee_id', 'users.id')
    .join('shifts', 'shift_registrations.shift_id', 'shifts.id')
    .join('stages', 'shift_registrations.stage_id', 'stages.id')
    .select(
      'shift_registrations.*', 
      'users.full_name as employee_name', 
      'shifts.name as shift_name', 
      'stages.name as stage_name'
    )
    .where('users.supervisor_id', supervisorId);
    
  if (weekStartDate) query.andWhere('shift_registrations.week_start_date', weekStartDate);
  if (status) query.andWhere('shift_registrations.status', status);

  return query.orderBy(['users.full_name', 'shift_registrations.day_of_week']);
};

exports.approveRegistration = async (registrationId, approverId) => {
  return await db.transaction(async (trx) => {
    // Lock row
    const reg = await trx('shift_registrations')
      .where({ id: registrationId })
      .forUpdate()
      .first();

    if (!reg) throw new Error("Registration not found");
    if (reg.status === 'APPROVED') return reg; // idempotent

    // Re-validate capacity
    const approvedCount = await trx('shift_registrations')
      .where({
        stage_id: reg.stage_id,
        week_start_date: reg.week_start_date,
        day_of_week: reg.day_of_week,
        status: 'APPROVED'
      })
      .count('id as count')
      .first();

    const stage = await trx('stages').where({ id: reg.stage_id }).first();
    if (parseInt(approvedCount.count) >= stage.max_workers) {
      throw new Error('Khâu này đã đủ người. Không thể duyệt.');
    }

    const [updated] = await trx('shift_registrations')
      .where({ id: registrationId })
      .update({ 
        status: 'APPROVED', 
        approved_by: approverId, 
        approved_at: new Date(),
        updated_at: new Date()
      })
      .returning('*');
      
    return updated;
  });
};

exports.rejectRegistration = async (registrationId, reason) => {
  const [updated] = await db('shift_registrations')
    .where({ id: registrationId })
    .update({ 
      status: 'REJECTED', 
      rejection_reason: reason,
      updated_at: db.fn.now()
    })
    .returning('*');
  return updated;
};
