import { Request, Response, NextFunction } from 'express';
import AuditLog, { AuditAction } from '../db/models/AuditLog.js';

export const auditLog = (action: AuditAction, entityType?: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id || null;
      const entityId = req.params.id || null;
      
      await AuditLog.create({
        userId,
        action,
        entityType: entityType || undefined,
        entityId: entityId || undefined,
        metadata: {
          method: req.method,
          path: req.path,
          query: req.query,
        },
        ipAddress: req.ip || req.socket.remoteAddress || null,
        userAgent: req.get('user-agent') || null,
      });
    } catch (error) {
      console.error('Audit log error:', error);
    }
    next();
  };
};
