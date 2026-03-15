const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../../config/database');

exports.login = async (employee_code, password) => {
  const user = await db('users').where({ employee_code, is_active: true }).first();
  if (!user) {
    throw new Error('Invalid credentials or inactive account');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const payload = {
    id: user.id,
    employee_code: user.employee_code,
    role: user.role,
    department: user.department
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });

  return { token, user: payload };
};

exports.changePassword = async (userId, oldPassword, newPassword) => {
  const user = await db('users').where({ id: userId }).first();
  
  const isMatch = await bcrypt.compare(oldPassword, user.password_hash);
  if (!isMatch) {
    throw new Error('Incorrect old password');
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await db('users').where({ id: userId }).update({ password_hash: newHash, updated_at: db.fn.now() });
};

exports.setupPassword = async (token, password) => {
  const user = await db('users')
    .where({ invitation_token: token })
    .where('invitation_expires_at', '>', new Date())
    .first();

  if (!user) {
    throw new Error('Mã lời mời không hợp lệ hoặc đã hết hạn');
  }

  const hash = await bcrypt.hash(password, 10);
  
  await db('users')
    .where({ id: user.id })
    .update({ 
      password_hash: hash, 
      invitation_token: null, 
      invitation_expires_at: null,
      updated_at: db.fn.now() 
    });

  return { message: 'Password setup successfully' };
};
