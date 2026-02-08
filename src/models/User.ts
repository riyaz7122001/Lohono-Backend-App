/**
 * ═══════════════════════════════════════════════════════════
 * User Model
 * ═══════════════════════════════════════════════════════════
 * Handles user authentication data.
 * Table: users
 * Columns: id, name, email, password, role, created_at, updated_at
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import bcrypt from 'bcryptjs';

// ─── Interface ────────────────────────────────────────────
export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  created_at?: Date;
  updated_at?: Date;
}

// Fields optional during creation (auto-generated)
interface IUserCreation extends Optional<IUser, 'id' | 'role' | 'created_at' | 'updated_at'> {}

// ─── Model Class ──────────────────────────────────────────
class User extends Model<IUser, IUserCreation> implements IUser {
  public id!: number;
  public name!: string;
  public email!: string;
  public password!: string;
  public role!: 'admin' | 'user';
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  /**
   * Compare a candidate password with the hashed password
   */
  public async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }

  /**
   * Return user data without sensitive fields (password)
   */
  public toSafeJSON(): Omit<IUser, 'password'> {
    const { password, ...safeUser } = this.toJSON() as IUser;
    return safeUser;
  }
}

// ─── Model Definition ─────────────────────────────────────
User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Name is required' },
        len: { args: [2, 100], msg: 'Name must be between 2 and 100 characters' },
      },
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: { msg: 'Must be a valid email address' },
        notEmpty: { msg: 'Email is required' },
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Password is required' },
        len: { args: [6, 255], msg: 'Password must be at least 6 characters' },
      },
    },
    role: {
      type: DataTypes.ENUM('admin', 'user'),
      defaultValue: 'user',
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'users',
    modelName: 'User',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
      /**
       * Hash password before saving to database
       */
      beforeCreate: async (user: User) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeUpdate: async (user: User) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
    },
  }
);

export default User;
