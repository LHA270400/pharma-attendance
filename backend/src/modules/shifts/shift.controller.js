const shiftService = require('./shift.service');

exports.getShifts = async (req, res) => {
  try {
    const data = await shiftService.getShifts();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createShift = async (req, res) => {
  try {
    const shift = await shiftService.createShift(req.body);
    res.status(201).json(shift);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateShift = async (req, res) => {
  try {
    const shift = await shiftService.updateShift(req.params.id, req.body);
    res.json(shift);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.toggleShift = async (req, res) => {
  try {
    const shift = await shiftService.toggleShift(req.params.id);
    res.json(shift);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
