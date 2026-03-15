const authService = require('./auth.service');

exports.login = async (req, res) => {
  try {
    const { employee_code, password } = req.body;
    if (!employee_code || !password) {
      return res.status(400).json({ message: 'employee_code and password are required' });
    }

    const data = await authService.login(employee_code, password);
    res.json(data);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

exports.me = async (req, res) => {
  res.json({ user: req.user });
};

exports.logout = async (req, res) => {
  // Client mostly handles dropping token
  res.json({ message: 'Logged out successfully' });
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, oldPassword, newPassword);
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.setupPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required' });
    }
    const result = await authService.setupPassword(token, password);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
