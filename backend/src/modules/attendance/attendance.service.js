const db = require('../../config/database');

exports.getTodayAttendance = async (filters) => {
  const query = db('shift_registrations')
    .join('users', 'shift_registrations.employee_id', 'users.id')
    .join('shifts', 'shift_registrations.shift_id', 'shifts.id')
    .join('stages', 'shift_registrations.stage_id', 'stages.id')
    .leftJoin('attendance_logs', 'shift_registrations.id', 'attendance_logs.shift_registration_id')
    .select(
      'shift_registrations.id as registration_id',
      'users.employee_code',
      'users.full_name',
      'shifts.name as shift_name',
      'stages.name as stage_name',
      'attendance_logs.checkin_time',
      'attendance_logs.checkout_time',
      db.raw("COALESCE(attendance_logs.status, 'PENDING') as status"),
      'attendance_logs.notes'
    )
    .where('shift_registrations.week_start_date', filters.week_start_date)
    .andWhere('shift_registrations.day_of_week', filters.day_of_week)
    .andWhere('shift_registrations.status', 'APPROVED');

  if (filters.department) query.andWhere('users.department', filters.department);
  if (filters.supervisor_id) query.andWhere('users.supervisor_id', filters.supervisor_id);
  if (filters.stage_id) query.andWhere('shift_registrations.stage_id', filters.stage_id);
  if (filters.shift_id) query.andWhere('shift_registrations.shift_id', filters.shift_id);

  if (filters.status) {
    if (filters.status === 'PENDING') {
      query.whereNull('attendance_logs.status');
    } else {
      query.andWhere('attendance_logs.status', filters.status);
    }
  }

  return query;
};

exports.markAttendance = async (registrationId, markedBy, type, notes = null) => {
  // type can be: 'CHECKIN', 'CHECKOUT', 'ABSENT'
  return db.transaction(async (trx) => {
    let log = await trx('attendance_logs')
      .where({ shift_registration_id: registrationId })
      .first();

    if (!log) {
      if (type === 'CHECKOUT') throw new Error("Cannot checkout before checkin");
      
      const newLog = {
        shift_registration_id: registrationId,
        marked_by: markedBy,
        status: type === 'ABSENT' ? 'ABSENT' : 'CHECKED_IN',
        notes
      };
      
      if (type === 'CHECKIN') newLog.checkin_time = new Date();
      
      const [inserted] = await trx('attendance_logs').insert(newLog).returning('*');
      return inserted;
    } else {
      const updateData = { marked_by: markedBy, updated_at: new Date() };
      if (notes) updateData.notes = notes;

      if (type === 'CHECKIN') {
        throw new Error("Already checked in");
      } else if (type === 'CHECKOUT') {
        if (log.status !== 'CHECKED_IN') throw new Error("Can only checkout if currently checked in");
        updateData.checkout_time = new Date();
        updateData.status = 'CHECKED_OUT';
      } else if (type === 'ABSENT') {
        updateData.status = 'ABSENT';
      }

      const [updated] = await trx('attendance_logs')
        .where({ id: log.id })
        .update(updateData)
        .returning('*');
      return updated;
    }
  });
};

exports.undoCheckin = async (registrationId) => {
  return db.transaction(async (trx) => {
    const log = await trx('attendance_logs')
      .where({ shift_registration_id: registrationId })
      .first();

    if (!log || log.status !== 'CHECKED_IN') {
      throw new Error("No active check-in found to undo");
    }

    const checkinTime = new Date(log.checkin_time);
    const now = new Date();
    const diffMins = Math.round((now - checkinTime) / 60000);
    const allowedMins = parseInt(process.env.CHECKIN_UNDO_MINUTES || 5);

    if (diffMins > allowedMins) {
      throw new Error(`Undo window expired (Allowed: ${allowedMins} mins, Elapsed: ${diffMins} mins)`);
    }

    await trx('attendance_logs').where({ id: log.id }).del();
    return { message: "Check-in undone successfully" };
  });
};
