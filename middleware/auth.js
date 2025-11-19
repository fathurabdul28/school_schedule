const API_KEY = process.env.API_KEY || 'SECRET123';

const apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      status: 'error',
      message: 'API Key is required'
    });
  }
  
  if (apiKey !== API_KEY) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid API Key'
    });
  }
  
  next();
};

const requireAuth = (req, res, next) => {
  const userRole = req.headers['x-user-role'];
  const userId = req.headers['x-user-id'];
  
  if (!userRole || !userId) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication required'
    });
  }
  
  req.user = { role: userRole, id: userId };
  next();
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. Insufficient permissions.'
      });
    }
    next();
  };
};

module.exports = {
  apiKeyAuth,
  requireAuth,
  requireRole
};