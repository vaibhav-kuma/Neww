import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

export enum VideoStatus {
  DRAFT = 'draft',
  PROCESSING = 'processing',
  PUBLISHED = 'published',
  UNPUBLISHED = 'unpublished',
  DELETED = 'deleted',
}

interface VideoAttributes {
  id: string;
  title: string;
  description: string;
  thumbnailUrl?: string | null;
  videoUrl: string;
  hlsManifestUrl?: string | null;
  duration: number;
  categoryId?: string | null;
  status: VideoStatus;
  views: number;
  likesCount: number;
  commentsCount: number;
  isLiveRecorded: boolean;
  liveStreamId?: string | null;
  uploadedBy: string;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface VideoCreationAttributes extends Optional<VideoAttributes, 'id' | 'createdAt' | 'updatedAt' | 'thumbnailUrl' | 'hlsManifestUrl' | 'categoryId' | 'status' | 'views' | 'likesCount' | 'commentsCount' | 'isLiveRecorded' | 'liveStreamId' | 'publishedAt'> {
  status?: VideoStatus;
  views?: number;
  likesCount?: number;
  commentsCount?: number;
  isLiveRecorded?: boolean;
}

class Video extends Model<VideoAttributes, VideoCreationAttributes> implements VideoAttributes {
  public id!: string;
  public title!: string;
  public description!: string;
  public thumbnailUrl!: string | null;
  public videoUrl!: string;
  public hlsManifestUrl!: string | null;
  public duration!: number;
  public categoryId!: string | null;
  public status!: VideoStatus;
  public views!: number;
  public likesCount!: number;
  public commentsCount!: number;
  public isLiveRecorded!: boolean;
  public liveStreamId!: string | null;
  public uploadedBy!: string;
  public publishedAt!: Date | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Video.init(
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
    videoUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    hlsManifestUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'categories',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(VideoStatus)),
      defaultValue: VideoStatus.DRAFT,
    },
    views: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    likesCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    commentsCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isLiveRecorded: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    liveStreamId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'videos',
    timestamps: true,
    indexes: [
      { fields: ['status'] },
      { fields: ['categoryId'] },
      { fields: ['uploadedBy'] },
      { fields: ['publishedAt'] },
    ],
  }
);

export default Video;
