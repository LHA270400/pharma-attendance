const attendanceService = require('./attendance.service');
const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
dayjs.extend(isoWeek);

exports.getToday = async (req, res) => {
  try {
    const targetDate = req.query.date ? dayjs(req.query.date) : dayjs();
    const filters = {
      week_start_date: targetDate.startOf('isoWeek').format('YYYY-MM-DD'),
      day_of_week: targetDate.isoWeekday(), // 1-7
      department: req.query.department,
      stage_id: req.query.stage_id,
      shift_id: req.query.shift_id,
      status: req.query.status
    };
    
    // Default filters for supervisors
    if (req.user.role === 'SUPERVISOR') {
      filters.supervisor_id = req.user.id;
    }

    const data = await attendanceService.getTodayAttendance(filters);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.checkin = async (req, res) => {
  try {
    const log = await attendanceService.markAttendance(req.params.registration_id, req.user.id, 'CHECKIN', req.body.notes);
    res.json(log);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.checkout = async (req, res) => {
  try {
    const log = await attendanceService.markAttendance(req.params.registration_id, req.user.id, 'CHECKOUT', req.body.notes);
    res.json(log);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.markAbsent = async (req, res) => {
  try {
    const log = await attendanceService.markAttendance(req.params.registration_id, req.user.id, 'ABSENT', req.body.notes);
    res.json(log);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.undoCheckin = async (req, res) => {
  try {
    const result = await attendanceService.undoCheckin(req.params.registration_id);
    res.json(result);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

// ...bulk checkin logic can loop over checkin
exports.bulkCheckin = async (req, res) => {
  try {
    const { ids } = req.body;
    const results = [];
    for(const id of ids) {
       try {
         results.push(await attendanceService.markAttendance(id, req.user.id, 'CHECKIN'));
       } catch(e) {}
    }
    res.json({ message: 'Bulk checkin processed', results });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
