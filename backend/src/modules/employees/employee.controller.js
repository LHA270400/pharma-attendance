const employeeService = require('./employee.service');

exports.getEmployees = async (req, res) => {
  try {
    const data = await employeeService.getEmployees(req.query);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createEmployee = async (req, res) => {
  try {
    const user = await employeeService.createEmployee(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const user = await employeeService.updateEmployee(req.params.id, req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deactivateEmployee = async (req, res) => {
  try {
    const user = await employeeService.deactivateEmployee(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.importExcel = async (req, res) => {
  // To be implemented using exceljs or xlsx
  res.status(501).json({ message: 'Excel import not implemented yet' });
};

exports.downloadTemplate = async (req, res) => {
  // To be implemented
  res.status(501).json({ message: 'Template download not implemented yet' });
};
