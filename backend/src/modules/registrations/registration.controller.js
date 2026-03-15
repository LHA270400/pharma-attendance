const registrationService = require('./registration.service');

exports.getMyWeek = async (req, res) => {
  try {
    const data = await registrationService.getWeeklyRegistrations(req.user.id, req.query.week_start);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.submitWeekly = async (req, res) => {
  try {
    const { employee_id, week_start_date, days } = req.body;
    // Tự đăng ký vs Hộ đăng ký
    const targetEmployeeId = employee_id || req.user.id;
    
    // Check role logic for 'Register on behalf'
    if (employee_id && req.user.role === 'WORKER') {
      return res.status(403).json({ message: 'Workers cannot register for others.' });
    }

    await registrationService.submitWeeklyRegistration(targetEmployeeId, req.user.id, week_start_date, days);
    res.status(200).json({ message: 'Weekly registration submitted successfully.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getTeamRegistrations = async (req, res) => {
  try {
    const data = await registrationService.getTeamRegistrations(req.user.id, req.query.week_start, req.query.status);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.approve = async (req, res) => {
  try {
    const result = await registrationService.approveRegistration(req.params.id, req.user.id);
    res.json(result);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.reject = async (req, res) => {
  try {
    const result = await registrationService.rejectRegistration(req.params.id, req.body.reason);
    res.json(result);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.bulkApprove = async (req, res) => {
  try {
    const { ids } = req.body;
    const results = [];
    const errors = [];
    
    // Process approvals sequentially to maintain transactional locks correctly
    for (const id of ids) {
      try {
        const result = await registrationService.approveRegistration(id, req.user.id);
        results.push(result);
      } catch (err) {
        errors.push({ id, error: err.message });
      }
    }
    
    res.json({ results, errors });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getDeadline = async (req, res) => {
  res.json({ day: process.env.REGISTRATION_DEADLINE_DAY, hour: process.env.REGISTRATION_DEADLINE_HOUR });
};
