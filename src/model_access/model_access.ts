import {
  InferAttributes,
  InferCreationAttributes,
  Model as SequelizeModel,
  DataTypes,
} from 'sequelize';
import {
  DeployStates,
  AccessRequestStatus,
  SubscriptionType,
} from '../constants/constants';
import { Model } from '../models/model';

/**
 * ModelAccess class representing the structure of a AI Model access.
 * Inherits from Model with inferred attributes and creation attributes.
 */
export class ModelAccess extends SequelizeModel<
  InferAttributes<ModelAccess>,
  InferCreationAttributes<ModelAccess>
> {
  declare modelAccessId: string;
  declare modelId: string;
  declare modelName: string;
  declare modelOwnerOrg: string;
  declare requestorId: string;
  declare requestorOrg: string;
  declare updatedBy: string;
  declare status: string;
  declare requestorComments?: string;
  declare approverComments?: string;
  declare revocationComments?: string;
  declare cancellationComments?: string;
  declare subscriptionType?: string;
  declare subscriptionEndDate?: string;
  declare deployHash?: string;
  declare deployStatus?: string;
  declare requestedTimestamp?: Date;
  declare updatedTimestamp?: Date;
  declare version: number;
}

export const MODEL_ACCESS_SCHEMA = {
  modelAccessId: {
    type: DataTypes.STRING,
    primaryKey: true,
    autoIncrement: false,
    field: 'model_access_id',
  },
  modelId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'model_id',
    references: {
      model: Model,
      key: 'model_id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  },
  modelName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'model_name',
  },
  modelOwnerOrg: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'model_owner_org',
  },
  requestorId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'requestor_id',
  },
  requestorOrg: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'requestor_org',
  },
  updatedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'updated_by',
  },
  status: {
    type: DataTypes.ENUM(
      AccessRequestStatus.NONE,
      AccessRequestStatus.SUBMITTED,
      AccessRequestStatus.APPROVED,
      AccessRequestStatus.REJECTED,
      AccessRequestStatus.REVOKED,
      AccessRequestStatus.CANCELLED,
    ),
    allowNull: false,
    unique: false,
    field: 'status',
  },
  subscriptionType: {
    type: DataTypes.ENUM(SubscriptionType.TRIAL, SubscriptionType.STANDARD),
    allowNull: true,
    unique: false,
    field: 'subscription_type',
    default_value: SubscriptionType.STANDARD,
  },
  subscriptionEndDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'subscription_end_date',
  },
  requestorComments: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'requestor_comments',
  },
  approverComments: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'approver_comments',
  },
  revocationComments: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'revocation_comments',
  },
  cancellationComments: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'cancellation_comments',
  },
  deployHash: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'deploy_hash',
  },
  deployStatus: {
    type: DataTypes.ENUM(
      DeployStates.UNPROCESSED,
      DeployStates.PROCESSING,
      DeployStates.PROCESSED,
      DeployStates.DEPLOY_FAILED,
      DeployStates.DEPLOY_TIMED_OUT,
    ),
    allowNull: true,
    field: 'deploy_status',
  },
  requestedTimestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'requested_timestamp',
  },
  updatedTimestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'updated_timestamp',
  },
  version: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'version',
    defaultValue: 0,
  },
};
