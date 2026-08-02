import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

export enum ReportStatus {
  PENDING = 'pending',
  REVIEWED = 'reviewed',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

export enum ReportType {
  VIDEO = 'video',
  COMMENT = 'comment',
  USER = 'user',
  LIVE_STREAM = 'live_stream',
}

interface ReportAttributes {
  id: string;
  reporterId: string;
  type: ReportType;
  targetId: string;
  reason: string;
  description?: string | null;
  status: ReportStatus;
  reviewedBy?: string | null;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface ReportCreationAttributes extends Optional<ReportAttributes, 'id' | 'createdAt' | 'updatedAt' | 'description' | 'status' | 'reviewedBy' | 'reviewedAt'> {
  status?: ReportStatus;
}

class Report extends Model<ReportAttributes, ReportCreationAttributes> implements ReportAttributes {
  public id!: string;
  public reporterId!: string;
  public type!: ReportType;
  public targetId!: string;
  public reason!: string;
  public description!: string | null;
  public status!: ReportStatus;
  public reviewedBy!: string | null;
  public reviewedAt!: Date | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Report.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    reporterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(ReportType)),
      allowNull: false,
    },
    targetId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ReportStatus)),
      defaultValue: ReportStatus.PENDING,
    },
    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'reports',
    timestamps: true,
    indexes: [
      { fields: ['type', 'targetId'] },
      { fields: ['reporterId'] },
      { fields: ['status'] },
    ],
  }
);

export default Report;
