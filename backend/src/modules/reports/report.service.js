const db = require('../../config/database');
const ExcelJS = require('exceljs');

exports.getDashboardStats = async (filters) => {
  const { week_start_date, day_of_week, supervisor_id } = filters;

  // Helper for supervisor filtering
  const applySupervisorFilter = (query) => {
    if (supervisor_id) {
      return query.join('users', 'shift_registrations.employee_id', 'users.id')
                  .where('users.supervisor_id', supervisor_id);
    }
    return query;
  };

  // 1. Counts
  const queries = [
    db('users').where('is_active', true).count('id as val').first(),
    
    applySupervisorFilter(db('shift_registrations').where({ week_start_date, day_of_week, status: 'APPROVED' }))
      .count('shift_registrations.id as val').first(),
    
    db('attendance_logs')
      .join('shift_registrations', 'attendance_logs.shift_registration_id', 'shift_registrations.id')
      .join('users', 'shift_registrations.employee_id', 'users.id')
      .where('shift_registrations.week_start_date', week_start_date)
      .andWhere('shift_registrations.day_of_week', day_of_week)
      .andWhere('attendance_logs.status', '!=', 'ABSENT')
      .modify(q => {
        if (supervisor_id) q.where('users.supervisor_id', supervisor_id);
      })
      .count('attendance_logs.id as val').first(),
    
    applySupervisorFilter(db('shift_registrations').where('shift_registrations.status', 'PENDING').andWhere('week_start_date', '>=', week_start_date))
      .count('shift_registrations.id as val').first()
  ];

  const [
    usersCount,
    registrationCounts,
    attendanceCount,
    pendingCount
  ] = await Promise.all(queries);

  // 2. Registration status grouping
  const statusLabels = {
    'PENDING': 'Chờ duyệt',
    'APPROVED': 'Đã duyệt',
    'REJECTED': 'Từ chối'
  };

  const registrationStatusRaw = await applySupervisorFilter(db('shift_registrations'))
    .select('shift_registrations.status')
    .count('shift_registrations.id as count')
    .where({ week_start_date })
    .groupBy('shift_registrations.status');

  const registrationStatus = registrationStatusRaw.map(r => ({
    status: r.status,
    statusLabel: statusLabels[r.status] || r.status,
    count: parseInt(r.count)
  }));

  // 3. Attendance by Stage (Expected vs Actual)
  const attendanceByStageQuery = db('stages')
    .leftJoin('shift_registrations', function() {
      this.on('stages.id', '=', 'shift_registrations.stage_id')
          .andOn('shift_registrations.week_start_date', '=', db.raw('?', [week_start_date]))
          .andOn('shift_registrations.day_of_week', '=', db.raw('?', [day_of_week]))
          .andOn('shift_registrations.status', '=', db.raw('?', ['APPROVED']));
    })
    .leftJoin('users', 'shift_registrations.employee_id', 'users.id')
    .leftJoin('attendance_logs', 'shift_registrations.id', 'attendance_logs.shift_registration_id')
    .select('stages.name as stage_name')
    .modify(q => {
      if (supervisor_id) q.where(function() {
        this.where('users.supervisor_id', supervisor_id).orWhereNull('users.id');
      });
    })
    .count('shift_registrations.id as expected')
    .count('attendance_logs.id as actual')
    .groupBy('stages.name');

  const attendanceByStage = await attendanceByStageQuery;

  return {
    counts: {
      users: parseInt(usersCount?.val || 0),
      activeRegistrations: parseInt(registrationCounts?.val || 0),
      pendingApprovals: parseInt(pendingCount?.val || 0),
      todayAttendance: parseInt(attendanceCount?.val || 0)
    },
    registrationStatus,
    attendanceByStage: attendanceByStage.map(a => ({
      stage_name: a.stage_name,
      'Dự kiến': parseInt(a.expected),
      'Thực tế': parseInt(a.actual)
    }))
  };
};

// ...excel export...
exports.exportAttendanceExcel = async (filters) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Điểm Danh');

  sheet.getRow(1).font = { bold: true, size: 12 };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1677FF' } };
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  sheet.columns = [
    { header: 'Mã NV', key: 'employee_code', width: 12 },
    { header: 'Họ Tên', key: 'full_name', width: 25 },
    { header: 'Tổ', key: 'department', width: 15 },
    { header: 'Ca', key: 'shift_name', width: 15 },
    { header: 'Khâu', key: 'stage_name', width: 20 },
    { header: 'Giờ Vào', key: 'checkin_time', width: 20 },
    { header: 'Giờ Ra', key: 'checkout_time', width: 20 },
    { header: 'Trạng Thái', key: 'status', width: 15 },
    { header: 'Ghi Chú', key: 'notes', width: 30 },
  ];

  const query = db('shift_registrations')
    .join('users', 'shift_registrations.employee_id', 'users.id')
    .join('shifts', 'shift_registrations.shift_id', 'shifts.id')
    .join('stages', 'shift_registrations.stage_id', 'stages.id')
    .leftJoin('attendance_logs', 'shift_registrations.id', 'attendance_logs.shift_registration_id')
    .select(
      'users.employee_code',
      'users.full_name',
      'users.department',
      'shifts.name as shift_name',
      'stages.name as stage_name',
      'attendance_logs.checkin_time',
      'attendance_logs.checkout_time',
      'attendance_logs.notes',
      db.raw("COALESCE(attendance_logs.status, 'PENDING') as status")
    )
    .where('shift_registrations.week_start_date', filters.week_start_date)
    .andWhere('shift_registrations.status', 'APPROVED');
    
  if (filters.department) query.andWhere('users.department', filters.department);

  const records = await query;
  
  records.forEach(row => {
    sheet.addRow({
      employee_code: row.employee_code,
      full_name: row.full_name,
      department: row.department,
      shift_name: row.shift_name,
      stage_name: row.stage_name,
      checkin_time: row.checkin_time ? new Date(row.checkin_time).toLocaleString('vi-VN') : '',
      checkout_time: row.checkout_time ? new Date(row.checkout_time).toLocaleString('vi-VN') : '',
      status: row.status,
      notes: row.notes || ''
    });
  });

  return workbook;
};

exports.getAttendanceReport = async (filters) => {
  const { startDate, endDate, department } = filters;

  const query = db('shift_registrations')
    .join('users', 'shift_registrations.employee_id', 'users.id')
    .join('shifts', 'shift_registrations.shift_id', 'shifts.id')
    .join('stages', 'shift_registrations.stage_id', 'stages.id')
    .leftJoin('attendance_logs', 'shift_registrations.id', 'attendance_logs.shift_registration_id')
    .select(
      'shift_registrations.id as registration_id',
      'shift_registrations.week_start_date',
      'shift_registrations.day_of_week',
      'users.employee_code',
      'users.full_name',
      'users.department',
      'shifts.name as shift_name',
      'stages.name as stage_name',
      'attendance_logs.checkin_time',
      'attendance_logs.checkout_time',
      'attendance_logs.notes',
      db.raw("COALESCE(attendance_logs.status, 'PENDING') as status")
    )
    .where('shift_registrations.status', 'APPROVED');

  if (startDate && endDate) {
    // Note: This logic assumes registrations are per day. 
    // We need to calculate the actual date of the registration based on week_start_date and day_of_week
    // Or just filter by week_start_date if that's what's intended.
    // The user said "trong tuần", so filtering by week_start_date is likely best.
    query.where('shift_registrations.week_start_date', startDate);
  }

  if (department) {
    query.where('users.department', department);
  }

  // Sort by day, shift, and employee name
  query.orderBy(['shift_registrations.day_of_week', 'shifts.id', 'users.full_name']);

  return query;
};
