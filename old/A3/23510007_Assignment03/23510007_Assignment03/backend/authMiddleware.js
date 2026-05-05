const jwt = require('jsonwebtoken');

const SECRET = 'secretkey';

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const userRole = (req.user.role || '').toString().toLowerCase();
    if (userRole !== (role || '').toString().toLowerCase()) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

module.exports = { verifyToken, requireRole, SECRET };
