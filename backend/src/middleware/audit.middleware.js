const db = require('../config/database');

exports.auditMiddleware = (action, tableName) => {
  return async (req, res, next) => {
    // We capture the original send/json to hook after the response
    const originalJson = res.json.bind(res);
    
    res.json = async (data) => {
      // Only log on successful mutations
      if (res.statusCode >= 200 && res.statusCode < 400) {
        try {
          await db('audit_logs').insert({
            user_id: req.user?.id || null,
            action: action,
            table_name: tableName,
            record_id: data?.id || req.params?.id || null,
            new_value: req.body ? JSON.stringify(req.body) : null,
            ip_address: req.ip || req.connection.remoteAddress
          });
        } catch (err) {
          console.error('Audit Log Error:', err);
        }
      }
      return originalJson(data);
    };
    
    next();
  };
};
