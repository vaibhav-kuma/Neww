import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

interface CommentAttributes {
  id: string;
  content: string;
  videoId?: string | null;
  userId: string;
  parentId?: string | null;
  likesCount: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CommentCreationAttributes extends Optional<CommentAttributes, 'id' | 'createdAt' | 'updatedAt' | 'videoId' | 'parentId' | 'likesCount' | 'isDeleted'> {
  likesCount?: number;
  isDeleted?: boolean;
}

class Comment extends Model<CommentAttributes, CommentCreationAttributes> implements CommentAttributes {
  public id!: string;
  public content!: string;
  public videoId!: string | null;
  public userId!: string;
  public parentId!: string | null;
  public likesCount!: number;
  public isDeleted!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Comment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    videoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'videos',
        key: 'id',
      },
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'comments',
        key: 'id',
      },
    },
    likesCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'comments',
    timestamps: true,
    indexes: [
      { fields: ['videoId'] },
      { fields: ['userId'] },
      { fields: ['parentId'] },
    ],
  }
);

export default Comment;
