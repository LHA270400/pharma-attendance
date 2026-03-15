const db = require('../src/config/database');
const registrationService = require('../src/modules/registrations/registration.service');
const reportService = require('../src/modules/reports/report.service');
const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
dayjs.extend(isoWeek);

async function verifyFlow() {
  console.log('--- BẮT ĐẦU TEST LUỒNG NGHIỆP VỤ ---');
  
  const workerId = '5e1e55b6-0494-4bb5-93b4-bf3d788a230b'; // WK001
  const supervisorId = 'a0139dbf-6550-4b62-9eb4-b69fdb1a41a1'; // SP001
  const shiftId = 'b7d0d1d7-99aa-44a0-b3f0-71732f0f1ed6'; // Ca sáng
  const stageId = 'e05aa7d4-6ef7-4327-b440-a476cbae039d'; // Đóng gói
  
  const today = dayjs();
  const weekStart = today.startOf('isoWeek').format('YYYY-MM-DD');
  const dayOfWeek = today.isoWeekday();

  console.log(`Kiểm tra tuần: ${weekStart}, Ngày trong tuần: ${dayOfWeek}`);

  try {
    // 1. Dọn dẹp dữ liệu cũ (để test sạch)
    await db('shift_registrations').where({ employee_id: workerId, week_start_date: weekStart }).del();
    console.log('1. Đã dọn dẹp dữ liệu cũ của Worker.');

    // 2. Kiểm tra Dashboard trước khi test
    const statsBefore = await reportService.getDashboardStats({ week_start_date: weekStart, day_of_week: dayOfWeek });
    console.log('2. Stats TRƯỚC khi duyệt:', statsBefore.counts);

    // 3. Worker đăng ký ca
    await registrationService.submitWeeklyRegistration(workerId, workerId, weekStart, [
      { day_of_week: dayOfWeek, shift_id: shiftId, stage_id: stageId, day_off: false }
    ]);
    console.log('3. Worker đã gửi đăng ký.');

    // 4. Lấy ID registration để duyệt
    const reg = await db('shift_registrations').where({ employee_id: workerId, week_start_date: weekStart }).first();
    
    // 5. Supervisor duyệt
    await registrationService.approveRegistration(reg.id, supervisorId);
    console.log('4. Supervisor đã duyệt ca.');

    // 6. Kiểm tra Dashboard sau khi duyệt
    const statsAfter = await reportService.getDashboardStats({ week_start_date: weekStart, day_of_week: dayOfWeek });
    console.log('5. Stats SAU khi duyệt:', statsAfter.counts);

    // 7. Kiểm tra danh sách điểm danh (cho trang Attendance)
    const attendanceService = require('../src/modules/attendance/attendance.service');
    const attendanceList = await attendanceService.getTodayAttendance({
      week_start_date: weekStart,
      day_of_week: dayOfWeek,
      supervisor_id: supervisorId
    });
    console.log(`6. Số lượng nhân viên hiện ra để điểm danh: ${attendanceList.length}`);

    if (statsAfter.counts.activeRegistrations === statsBefore.counts.activeRegistrations + 1 && attendanceList.length >= 1) {
      console.log('✅ KẾT QUẢ: Toàn bộ luồng (Duyệt -> Dashboard -> Điểm danh) hoạt động HOÀN HẢO!');
    } else {
      console.log('❌ KẾT QUẢ: Có lỗi trong việc hiển thị danh sách điểm danh.');
    }

  } catch (error) {
    console.error('LỖI KHI CHẠY TEST:', error.message);
  } finally {
    await db.destroy();
    process.exit();
  }
}

verifyFlow();
