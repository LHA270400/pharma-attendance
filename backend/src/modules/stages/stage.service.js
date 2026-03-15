const db = require('../../config/database');

exports.getStages = async () => {
  return db('stages').orderBy('code', 'asc');
};

exports.createStage = async (data) => {
  const [stage] = await db('stages').insert(data).returning('*');
  return stage;
};

exports.updateStage = async (id, data) => {
  const [stage] = await db('stages').where({ id }).update(data).returning('*');
  return stage;
};

exports.toggleStage = async (id) => {
  const stage = await db('stages').where({ id }).first();
  if(!stage) throw new Error("Stage not found");
  const [updated] = await db('stages').where({ id }).update({ is_active: !stage.is_active }).returning('*');
  return updated;
};

// Simplified stub for capacity
exports.getCapacity = async (date) => {
  const stages = await this.getStages();
  return stages.map(st => ({
    id: st.id,
    name: st.name,
    max_workers: st.max_workers,
    registered_count: 0, 
    is_full: false
  }));
};
