import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

interface LikeAttributes {
  id: string;
  userId: string;
  videoId?: string | null;
  commentId?: string | null;
  createdAt: Date;
}

interface LikeCreationAttributes extends Optional<LikeAttributes, 'id' | 'createdAt' | 'videoId' | 'commentId'> {}

class Like extends Model<LikeAttributes, LikeCreationAttributes> implements LikeAttributes {
  public id!: string;
  public userId!: string;
  public videoId!: string | null;
  public commentId!: string | null;
  public readonly createdAt!: Date;
}

Like.init(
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
    videoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'videos',
        key: 'id',
      },
    },
    commentId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'comments',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'likes',
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['videoId'] },
      { fields: ['commentId'] },
      { fields: ['userId', 'videoId'], unique: true },
      { fields: ['userId', 'commentId'], unique: true },
    ],
  }
);

export default Like;
