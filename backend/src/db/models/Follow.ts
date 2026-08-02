import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

interface FollowAttributes {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: Date;
}

interface FollowCreationAttributes extends Optional<FollowAttributes, 'id' | 'createdAt'> {}

class Follow extends Model<FollowAttributes, FollowCreationAttributes> implements FollowAttributes {
  public id!: string;
  public followerId!: string;
  public followingId!: string;
  public readonly createdAt!: Date;
}

Follow.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    followerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    followingId: {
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
    tableName: 'follows',
    timestamps: true,
    indexes: [
      { fields: ['followerId'] },
      { fields: ['followingId'] },
      { fields: ['followerId', 'followingId'], unique: true },
    ],
  }
);

export default Follow;
