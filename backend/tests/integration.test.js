const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/database');
const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
dayjs.extend(isoWeek);

describe('Integration Tests - Attendance Flow', () => {
  let workerToken;
  let supervisorToken;
  let sysAdminToken;
  let registrationId;
  
  const weekStart = dayjs().startOf('isoWeek').format('YYYY-MM-DD');
  const dayOfWeek = dayjs().isoWeekday();

  beforeAll(async () => {
    // 1. Login Worker
    const workerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ employee_code: 'WK001', password: '123456' });
    workerToken = workerLogin.body.token;

    // 2. Login Supervisor
    const supervisorLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ employee_code: 'SP001', password: '123456' });
    supervisorToken = supervisorLogin.body.token;

    // 3. Login SysAdmin
    const sysAdminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ employee_code: 'SA001', password: '123456' });
    sysAdminToken = sysAdminLogin.body.token;

    // Clean up old data for this specific week to ensure test isolation
    const workerId = workerLogin.body.user.id;
    await db('attendance_logs')
      .whereIn('shift_registration_id', function() {
        this.select('id').from('shift_registrations').where({ employee_id: workerId, week_start_date: weekStart });
      }).del();
    await db('shift_registrations').where({ employee_id: workerId, week_start_date: weekStart }).del();
  });

  afterAll(async () => {
    await db.destroy();
  });

  test('Worker should be able to submit weekly registration', async () => {
    const shift = await db('shifts').first();
    const stage = await db('stages').first();

    const res = await request(app)
      .post('/api/v1/registrations/weekly')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        week_start_date: weekStart,
        days: [
          { day_of_week: dayOfWeek, shift_id: shift.id, stage_id: stage.id, day_off: false }
        ]
      });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('successfully');

    // Get the registration ID for next steps
    const reg = await db('shift_registrations').where({ week_start_date: weekStart, day_of_week: dayOfWeek }).first();
    registrationId = reg.id;
    expect(registrationId).toBeDefined();
  });

  test('Supervisor should be able to approve registration', async () => {
    const res = await request(app)
      .patch(`/api/v1/registrations/${registrationId}/approve`)
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('APPROVED');
  });

  test('Dashboard should show the approved registration', async () => {
    const res = await request(app)
      .get('/api/v1/reports/dashboard')
      .query({ date: dayjs().format('YYYY-MM-DD') })
      .set('Authorization', `Bearer ${supervisorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.counts.activeRegistrations).toBeGreaterThanOrEqual(1);
    // Count PENDING might be 0 if this was the only one
  });

  test('Supervisor should be able to mark check-in', async () => {
    const res = await request(app)
      .post(`/api/v1/attendance/${registrationId}/checkin`)
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({ notes: 'Test checkin' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CHECKED_IN');
  });

  test('Supervisor should be able to mark check-out', async () => {
    const res = await request(app)
      .post(`/api/v1/attendance/${registrationId}/checkout`)
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({ notes: 'Test checkout' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CHECKED_OUT');
  });

  test('Dashboard counts should be accurate after attendance', async () => {
    const res = await request(app)
      .get('/api/v1/reports/dashboard')
      .query({ date: dayjs().format('YYYY-MM-DD') })
      .set('Authorization', `Bearer ${supervisorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.counts.todayAttendance).toBeGreaterThanOrEqual(1);
  });

  test('Worker should NOT get 400 error when re-submitting a week with APPROVED days', async () => {
    const shift = await db('shifts').first();
    const stage = await db('stages').first();

    // Re-submit the same week. Tuesday is already APPROVED.
    // We try to add Wednesday (dayOfWeek + 1 if possible, or just re-send Tuesday)
    const nextDay = (dayOfWeek % 7) + 1;

    const res = await request(app)
      .post('/api/v1/registrations/weekly')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        week_start_date: weekStart,
        days: [
          { day_of_week: dayOfWeek, shift_id: shift.id, stage_id: stage.id, day_off: false },
          { day_of_week: nextDay, shift_id: shift.id, stage_id: stage.id, day_off: false }
        ]
      });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('successfully');
    
    // Verify Tuesday is still APPROVED and Wednesday is PENDING
    const regs = await db('shift_registrations')
      .where({ week_start_date: weekStart })
      .whereIn('day_of_week', [dayOfWeek, nextDay]);
    
    const tue = regs.find(r => r.day_of_week === dayOfWeek);
    const wed = regs.find(r => r.day_of_week === nextDay);
    
    expect(tue.status).toBe('APPROVED');
    expect(wed.status).toBe('PENDING');
  });

  test('Attendance list should support status filtering', async () => {
    // 1. Filter PENDING (before checkout)
    const resPending = await request(app)
      .get('/api/v1/attendance/today')
      .query({ date: dayjs().format('YYYY-MM-DD'), status: 'CHECKED_OUT' })
      .set('Authorization', `Bearer ${supervisorToken}`);

    // Since we just checked out in previous test, it should have 1
    expect(resPending.status).toBe(200);
    expect(resPending.body.length).toBeGreaterThanOrEqual(1);
    expect(resPending.body[0].status).toBe('CHECKED_OUT');

    // 2. Filter PENDING (different status)
    const resAbsent = await request(app)
      .get('/api/v1/attendance/today')
      .query({ date: dayjs().format('YYYY-MM-DD'), status: 'ABSENT' })
      .set('Authorization', `Bearer ${supervisorToken}`);

    expect(resAbsent.status).toBe(200);
    expect(resAbsent.body.every(r => r.status === 'ABSENT')).toBe(true);
  });

  test('Account invitation flow should work', async () => {
    // 1. SYS_ADMIN creates a new employee with email
    const newEmpData = {
      employee_code: 'INVIT001',
      full_name: 'Invited User',
      role: 'WORKER',
      email: 'invited@example.com',
      department: 'Tổ 1'
    };

    const resCreate = await request(app)
      .post('/api/v1/employees')
      .send(newEmpData)
      .set('Authorization', `Bearer ${sysAdminToken}`);

    expect(resCreate.status).toBe(201);
    expect(resCreate.body.email).toBe('invited@example.com');

    // 2. Check in DB for token
    const user = await db('users').where({ employee_code: 'INVIT001' }).first();
    expect(user.invitation_token).toBeDefined();
    expect(user.password_hash).toBeNull();

    // 3. Setup password using token
    const resSetup = await request(app)
      .post('/api/v1/auth/setup-password')
      .send({
        token: user.invitation_token,
        password: 'newpassword123'
      });

    expect(resSetup.status).toBe(200);

    // 4. Verify password updated and account can login
    const resLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({
        employee_code: 'INVIT001',
        password: 'newpassword123'
      });

    expect(resLogin.status).toBe(200);
    expect(resLogin.body.token).toBeDefined();

    // Cleanup
    await db('users').where({ id: user.id }).del();
  });
});
