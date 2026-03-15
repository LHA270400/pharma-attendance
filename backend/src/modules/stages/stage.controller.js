const stageService = require('./stage.service');

exports.getStages = async (req, res) => {
  try {
    const data = await stageService.getStages();
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createStage = async (req, res) => {
  try {
    const stage = await stageService.createStage(req.body);
    res.status(201).json(stage);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
exports.updateStage = async (req, res) => {
  try {
    const stage = await stageService.updateStage(req.params.id, req.body);
    res.json(stage);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
exports.toggleStage = async (req, res) => {
  try {
    const stage = await stageService.toggleStage(req.params.id);
    res.json(stage);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
exports.getCapacity = async (req, res) => {
  try {
    const data = await stageService.getCapacity(req.query.date);
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
