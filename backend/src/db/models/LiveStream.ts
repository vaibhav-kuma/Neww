import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

export enum LiveStreamStatus {
  SCHEDULED = 'scheduled',
  LIVE = 'live',
  ENDED = 'ended',
}

interface LiveStreamAttributes {
  id: string;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  streamKey: string;
  rtmpUrl: string;
  hlsManifestUrl?: string | null;
  status: LiveStreamStatus;
  scheduledAt: Date;
  startedAt?: Date | null;
  endedAt?: Date | null;
  recordingVideoId?: string | null;
  viewerCount: number;
  categoryId?: string | null;
  hostedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface LiveStreamCreationAttributes extends Optional<LiveStreamAttributes, 'id' | 'createdAt' | 'updatedAt' | 'description' | 'thumbnailUrl' | 'hlsManifestUrl' | 'status' | 'startedAt' | 'endedAt' | 'recordingVideoId' | 'viewerCount' | 'categoryId'> {
  status?: LiveStreamStatus;
  viewerCount?: number;
}

class LiveStream extends Model<LiveStreamAttributes, LiveStreamCreationAttributes> implements LiveStreamAttributes {
  public id!: string;
  public title!: string;
  public description!: string | null;
  public thumbnailUrl!: string | null;
  public streamKey!: string;
  public rtmpUrl!: string;
  public hlsManifestUrl!: string | null;
  public status!: LiveStreamStatus;
  public scheduledAt!: Date;
  public startedAt!: Date | null;
  public endedAt!: Date | null;
  public recordingVideoId!: string | null;
  public viewerCount!: number;
  public categoryId!: string | null;
  public hostedBy!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

LiveStream.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    thumbnailUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    streamKey: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    rtmpUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    hlsManifestUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(LiveStreamStatus)),
      defaultValue: LiveStreamStatus.SCHEDULED,
    },
    scheduledAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    endedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    recordingVideoId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    viewerCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    hostedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'live_streams',
    timestamps: true,
    indexes: [
      { fields: ['status'] },
      { fields: ['scheduledAt'] },
      { fields: ['streamKey'] },
    ],
  }
);

export default LiveStream;
