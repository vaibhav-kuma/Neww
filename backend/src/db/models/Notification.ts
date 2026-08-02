import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

export enum NotificationType {
  NEW_VIDEO = 'new_video',
  LIVE_STARTED = 'live_started',
  COMMENT_REPLY = 'comment_reply',
  LIKE_RECEIVED = 'like_received',
  FOLLOWED = 'followed',
  SYSTEM = 'system',
}

interface NotificationAttributes {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any> | null;
  isRead: boolean;
  videoId?: string | null;
  liveStreamId?: string | null;
  fromUserId?: string | null;
  createdAt: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'id' | 'createdAt' | 'data' | 'isRead' | 'videoId' | 'liveStreamId' | 'fromUserId'> {
  isRead?: boolean;
}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  public id!: string;
  public userId!: string;
  public type!: NotificationType;
  public title!: string;
  public message!: string;
  public data!: Record<string, any> | null;
  public isRead!: boolean;
  public videoId!: string | null;
  public liveStreamId!: string | null;
  public fromUserId!: string | null;
  public readonly createdAt!: Date;
}

Notification.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(NotificationType)),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    data: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    videoId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    liveStreamId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    fromUserId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'notifications',
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['isRead'] },
      { fields: ['type'] },
    ],
  }
);

export default Notification;
