import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import config from '../config/index.js';

export const handleAsyncError = (fn: Function) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err: Error | AppError, req: AuthRequest, res: Response, next: NextFunction): void => {
  console.error('Error:', err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  // Sequelize validation errors
  if ((err as any).name === 'SequelizeValidationError') {
    const errors = (err as any).errors.map((e: any) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(400).json({ error: 'Validation error', details: errors });
    return;
  }

  // Sequelize unique constraint
  if ((err as any).name === 'SequelizeUniqueConstraintError') {
    res.status(409).json({ error: 'Resource already exists' });
    return;
  }

  // Default error
  res.status(500).json({
    error: config.env === 'development' ? err.message : 'Internal server error',
  });
};
