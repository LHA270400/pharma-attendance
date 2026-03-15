const db = require('../../config/database');

exports.getShifts = async () => {
  return db('shifts').orderBy('start_time', 'asc');
};

exports.createShift = async (data) => {
  const [shift] = await db('shifts').insert(data).returning('*');
  return shift;
};

exports.updateShift = async (id, data) => {
  const [shift] = await db('shifts').where({ id }).update(data).returning('*');
  return shift;
};

exports.toggleShift = async (id) => {
  const shift = await db('shifts').where({ id }).first();
  if(!shift) throw new Error("Shift not found");
  const [updated] = await db('shifts').where({ id }).update({ is_active: !shift.is_active }).returning('*');
  return updated;
};
