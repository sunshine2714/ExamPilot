const { getStorage } = require('./storage');

// Middleware to check if user is authenticated
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

// Middleware to check user role
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const storage = getStorage();
    const user = storage.users.get(req.session.userId);
    
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    req.user = user;
    next();
  };
}

// Helper function to get current user from session
function getCurrentUser(req) {
  if (!req.session.userId) {
    return null;
  }
  
  const storage = getStorage();
  return storage.users.get(req.session.userId);
}

// Helper function to check if user has specific role
function hasRole(user, roles) {
  if (!user) return false;
  
  if (Array.isArray(roles)) {
    return roles.includes(user.role);
  }
  
  return user.role === roles;
}

// Helper function to validate user permissions for resource access
function canAccessResource(currentUser, resourceOwnerId, allowedRoles = []) {
  if (!currentUser) return false;
  
  // Admin can access everything
  if (currentUser.role === 'admin') return true;
  
  // Check if user has allowed role
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return false;
  }
  
  // User can access their own resources
  if (resourceOwnerId && currentUser.id === resourceOwnerId) {
    return true;
  }
  
  return false;
}

// Password validation helper (basic implementation)
function validatePassword(password) {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long' };
  }
  
  return { valid: true };
}

// Email validation helper
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return { valid: false, message: 'Please provide a valid email address' };
  }
  
  return { valid: true };
}

// Username validation helper
function validateUsername(username) {
  if (!username || username.length < 3) {
    return { valid: false, message: 'Username must be at least 3 characters long' };
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { valid: false, message: 'Username can only contain letters, numbers, and underscores' };
  }
  
  return { valid: true };
}

// User data sanitization
function sanitizeUser(user) {
  if (!user) return null;
  
  const { password, ...sanitizedUser } = user;
  return sanitizedUser;
}

// Check if user exists by username or email
function userExists(username, email, excludeId = null) {
  const storage = getStorage();
  const users = Array.from(storage.users.values());
  
  return users.some(user => 
    user.id !== excludeId && (user.username === username || user.email === email)
  );
}

module.exports = {
  requireAuth,
  requireRole,
  getCurrentUser,
  hasRole,
  canAccessResource,
  validatePassword,
  validateEmail,
  validateUsername,
  sanitizeUser,
  userExists
};
