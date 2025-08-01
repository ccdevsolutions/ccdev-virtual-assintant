const jwt = require('jsonwebtoken');

// Authentication middleware
const authenticateToken = (userService) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.startsWith('Bearer ') 
        ? authHeader.substring(7) 
        : null;

      if (!token) {
        return res.status(401).json({ 
          error: 'Access denied. No token provided.' 
        });
      }

      // Verify token
      const decoded = userService.verifyToken(token);
      
      // Get user details
      const user = await userService.getUserById(decoded.userId);
      if (!user) {
        return res.status(401).json({ 
          error: 'Invalid token. User not found.' 
        });
      }

      // Add user to request object
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        plan: user.plan
      };

      next();
    } catch (error) {
      console.error('Authentication error:', error);
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ 
          error: 'Token has expired. Please login again.' 
        });
      }
      
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ 
          error: 'Invalid token format.' 
        });
      }

      return res.status(401).json({ 
        error: 'Authentication failed.' 
      });
    }
  };
};

// Authorization middleware for admin-only routes
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Access denied. Admin privileges required.' 
    });
  }
  next();
};

// Authorization middleware for owner access (user can only access their own resources)
const requireOwnership = (userService) => {
  return async (req, res, next) => {
    try {
      const clientId = req.params.clientId;
      const userId = req.user.id;

      // Admin can access anything
      if (req.user.role === 'admin') {
        return next();
      }

      // Check if user owns the client
      const ownsClient = await userService.userOwnsClient(userId, clientId);
      if (!ownsClient) {
        return res.status(403).json({ 
          error: 'Access denied. You do not own this resource.' 
        });
      }

      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({ 
        error: 'Error verifying resource ownership.' 
      });
    }
  };
};

// Optional authentication middleware (for public routes that may benefit from user context)
const optionalAuth = (userService) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.startsWith('Bearer ') 
        ? authHeader.substring(7) 
        : null;

      if (token) {
        try {
          const decoded = userService.verifyToken(token);
          const user = await userService.getUserById(decoded.userId);
          
          if (user) {
            req.user = {
              id: user.id,
              email: user.email,
              role: user.role,
              plan: user.plan
            };
          }
        } catch (error) {
          // Ignore token errors for optional auth
          console.log('Optional auth token invalid:', error.message);
        }
      }

      next();
    } catch (error) {
      // Don't block the request for optional auth errors
      next();
    }
  };
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireOwnership,
  optionalAuth
}; 