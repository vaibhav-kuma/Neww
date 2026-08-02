import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../index.js';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  PENDING = 'pending',
}

interface UserAttributes {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  avatar?: string | null;
  isBlocked: boolean;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiry?: Date | null;
  razorpaySubscriptionId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt' | 'avatar' | 'subscriptionExpiry' | 'razorpaySubscriptionId'> {
  subscriptionStatus?: SubscriptionStatus;
  isBlocked?: boolean;
  role?: UserRole;
}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public email!: string;
  public password!: string;
  public name!: string;
  public role!: UserRole;
  public avatar!: string | null;
  public isBlocked!: boolean;
  public subscriptionStatus!: SubscriptionStatus;
  public subscriptionExpiry!: Date | null;
  public razorpaySubscriptionId!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      defaultValue: UserRole.USER,
      allowNull: false,
    },
    avatar: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isBlocked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    subscriptionStatus: {
      type: DataTypes.ENUM(...Object.values(SubscriptionStatus)),
      defaultValue: SubscriptionStatus.EXPIRED,
    },
    subscriptionExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    razorpaySubscriptionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    indexes: [
      { fields: ['email'] },
      { fields: ['role'] },
      { fields: ['subscriptionStatus'] },
    ],
  }
);

export default User;
