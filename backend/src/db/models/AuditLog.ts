import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

export enum AuditAction {
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  VIDEO_UPLOAD = 'video_upload',
  VIDEO_PUBLISH = 'video_publish',
  VIDEO_UNPUBLISH = 'video_unpublish',
  VIDEO_DELETE = 'video_delete',
  LIVE_START = 'live_start',
  LIVE_END = 'live_end',
  SUBSCRIPTION_CREATE = 'subscription_create',
  SUBSCRIPTION_CANCEL = 'subscription_cancel',
  COMMENT_DELETE = 'comment_delete',
  USER_BLOCK = 'user_block',
  USER_UNBLOCK = 'user_unblock',
}

interface AuditLogAttributes {
  id: string;
  userId?: string | null;
  action: AuditAction;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, any> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

interface AuditLogCreationAttributes extends Optional<AuditLogAttributes, 'id' | 'createdAt' | 'userId' | 'entityType' | 'entityId' | 'metadata' | 'ipAddress' | 'userAgent'> {}

class AuditLog extends Model<AuditLogAttributes, AuditLogCreationAttributes> implements AuditLogAttributes {
  public id!: string;
  public userId!: string | null;
  public action!: AuditAction;
  public entityType!: string | null;
  public entityId!: string | null;
  public metadata!: Record<string, any> | null;
  public ipAddress!: string | null;
  public userAgent!: string | null;
  public readonly createdAt!: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    action: {
      type: DataTypes.ENUM(...Object.values(AuditAction)),
      allowNull: false,
    },
    entityType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    entityId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['action'] },
      { fields: ['entityType', 'entityId'] },
    ],
  }
);

export default AuditLog;
