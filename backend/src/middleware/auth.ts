import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import User, { UserRole } from '../db/models/User.js';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const decoded = jwt.verify(token, config.jwtSecret) as { userId: string };
    
    const user = await User.findByPk(decoded.userId);
    
    if (!user || user.isBlocked) {
      res.status(401).json({ error: 'Invalid or blocked user' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== UserRole.ADMIN) {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
};

export const requireSubscription = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  // Admins bypass subscription requirement
  if (req.user.role === UserRole.ADMIN) {
    next();
    return;
  }

  const user = await User.findByPk(req.user.id);
  
  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return;
  }

  const now = new Date();
  const isActive = 
    user.subscriptionStatus === 'active' && 
    (!user.subscriptionExpiry || new Date(user.subscriptionExpiry) > now);

  if (!isActive) {
    res.status(403).json({ 
      error: 'Active subscription required',
      requiresSubscription: true 
    });
    return;
  }

  next();
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, config.jwtSecret) as { userId: string };
      const user = await User.findByPk(decoded.userId);
      
      if (user && !user.isBlocked) {
        req.user = {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      }
    }
  } catch (error) {
    // Ignore auth errors for optional auth
  }
  next();
};
