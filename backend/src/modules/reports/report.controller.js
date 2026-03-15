const reportService = require('./report.service');
const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
dayjs.extend(isoWeek);

exports.getDashboard = async (req, res) => {
  try {
    const targetDate = req.query.date ? dayjs(req.query.date) : dayjs();
    const filters = {
      week_start_date: targetDate.startOf('isoWeek').format('YYYY-MM-DD'),
      day_of_week: targetDate.isoWeekday()
    };
    
    // Only filter by supervisor if user is a SUPERVISOR
    if (req.user.role === 'SUPERVISOR') {
      filters.supervisor_id = req.user.id;
    }

    const data = await reportService.getDashboardStats(filters);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.exportAttendance = async (req, res) => {
  try {
    const { week_start, department } = req.query;
    if (!week_start) return res.status(400).json({ message: "week_start is required for export" });

    const workbook = await reportService.exportAttendanceExcel({
      week_start_date: week_start,
      department
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=DiemDanh_${week_start}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getAttendanceReport = async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      department: req.query.department
    };
    
    // Default to supervisor's department if they are not HR/Admin
    if (req.user.role === 'SUPERVISOR' && !filters.department && req.user.department) {
      filters.department = req.user.department;
    }

    const data = await reportService.getAttendanceReport(filters);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
};
