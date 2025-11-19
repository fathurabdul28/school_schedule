const db = require('../config/database');

const authenticateApiKey = async (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      error: 'API Key required',
      message: 'Please provide x-api-key in headers'
    });
  }

  try {
    const result = await db.query(
      'SELECT ak.*, u.role FROM api_keys ak JOIN users u ON ak.user_id = u.id WHERE ak.key_value = $1 AND ak.is_active = true',
      [apiKey]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid API Key',
        message: 'The provided API key is invalid or inactive'
      });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    res.status(500).json({
      error: 'Authentication failed',
      message: 'Internal server error during authentication'
    });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: `Required roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};

module.exports = {
  authenticateApiKey,
  requireRole
};