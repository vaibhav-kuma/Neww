import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import config from '../config/index.js';
import User, { UserRole, SubscriptionStatus } from '../db/models/User.js';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';
import { handleAsyncError, AppError } from '../utils/error.js';
import { AuthRequest } from '../middleware/auth.js';
import AuditLog, { AuditAction } from '../db/models/AuditLog.js';

export const register = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  
  handleAsyncError(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const { email, password, name } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    // Create user
    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      role: UserRole.USER,
      subscriptionStatus: SubscriptionStatus.EXPIRED,
    });

    // Generate token
    const token = generateToken(user.id);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    });
  }),
];

export const login = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  
  handleAsyncError(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    if (user.isBlocked) {
      throw new AppError('Account blocked', 403);
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Generate token
    const token = generateToken(user.id);

    // Log action
    await AuditLog.create({
      userId: user.id,
      action: AuditAction.USER_LOGIN,
      ipAddress: req.ip || null,
      userAgent: req.get('user-agent') || null,
    });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        subscriptionStatus: user.subscriptionStatus,
        subscriptionExpiry: user.subscriptionExpiry,
      },
      token,
    });
  }),
];

export const logout = handleAsyncError(async (req: AuthRequest, res: Response) => {
  res.clearCookie('token');
  
  if (req.user) {
    await AuditLog.create({
      userId: req.user.id,
      action: AuditAction.USER_LOGOUT,
      ipAddress: req.ip || null,
      userAgent: req.get('user-agent') || null,
    });
  }

  res.json({ message: 'Logged out successfully' });
});

export const getCurrentUser = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ['password'] },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      subscriptionStatus: user.subscriptionStatus,
      subscriptionExpiry: user.subscriptionExpiry,
      createdAt: user.createdAt,
    },
  });
});

export const updateProfile = [
  body('name').optional().trim().notEmpty(),
  body('avatar').optional().isURL(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const { name, avatar } = req.body;
    
    if (name) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
      },
    });
  }),
];
