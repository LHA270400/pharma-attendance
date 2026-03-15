const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../../config/database');
const emailService = require('../../services/email.service');

exports.getEmployees = async (filters) => {
  const query = db('users').select('id', 'employee_code', 'full_name', 'role', 'department', 'phone', 'is_active', 'created_at');
  
  if (filters.department) query.where('department', filters.department);
  if (filters.is_active !== undefined) query.where('is_active', filters.is_active);
  if (filters.search) query.where('full_name', 'ilike', `%${filters.search}%`);
  
  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 20;
  const offset = (page - 1) * limit;
  query.limit(limit).offset(offset);
  
  const data = await query.orderBy('created_at', 'desc');
  return data;
};

exports.createEmployee = async (data) => {
  if (data.email) {
    // Invitation flow
    const token = crypto.randomBytes(32).toString('hex');
    data.invitation_token = token;
    data.invitation_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    data.password_hash = null;
    
    const [user] = await db('users').insert(data).returning(['id', 'employee_code', 'full_name', 'role', 'email']);
    
    // Non-blocking email sending
    emailService.sendInvitationEmail(data.email, data.full_name, token);
    
    return user;
  } else {
    // Regular flow (with password or default password)
    if (data.password) {
      data.password_hash = await bcrypt.hash(data.password, 10);
      delete data.password;
    } else {
      data.password_hash = await bcrypt.hash('123456', 10); // Default password
    }
    
    const [user] = await db('users').insert(data).returning(['id', 'employee_code', 'full_name', 'role', 'email']);
    return user;
  }
};

exports.updateEmployee = async (id, data) => {
  if (data.password) {
    data.password_hash = await bcrypt.hash(data.password, 10);
    delete data.password;
  }
  
  data.updated_at = db.fn.now();
  const [user] = await db('users').where({ id }).update(data).returning(['id', 'employee_code', 'full_name', 'role']);
  return user;
};

exports.deactivateEmployee = async (id) => {
  const [user] = await db('users').where({ id }).update({ is_active: false, updated_at: db.fn.now() }).returning(['id', 'is_active']);
  return user;
};
