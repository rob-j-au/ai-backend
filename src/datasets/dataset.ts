import {
  InferAttributes,
  InferCreationAttributes,
  Model,
  DataTypes,
} from 'sequelize';
import {
  DeployStates,
  EntityStatus,
  MandatoryCustomAttributeValues,
  EntityVisibility,
  GovernancePlatform,
} from '../constants/constants';

/**
 * Dataset class representing the structure of a dataset.
 * Inherits from Model with inferred attributes and creation attributes.
 */
export class Dataset extends Model<
  InferAttributes<Dataset>,
  InferCreationAttributes<Dataset>
> {
  declare dsId: string;
  declare dsName: string;
  declare dsType: string;
  declare dsDescription?: string;
  declare dsPromoText: string;
  declare dsOwnerOrg: string;
  declare dsUrl: string;
  declare dsHash: string;
  declare dsTags?: string[];
  declare piiFree: string;
  declare hapFree: string;
  declare copyrightFree: string;
  declare dsCustomAttrs?: { key: string; value: string }[];
  declare dsVisibility: string;
  declare governancePlatform: string;
  declare status: string;
  declare deprecationDate?: Date;
  declare createdBy: string;
  declare updatedBy: string;
  declare deployHash?: string;
  declare deployStatus?: string;
  declare version?: number;
  declare createdTimestamp?: Date;
  declare updatedTimestamp?: Date;
}

export const DATASET_SCHEMA = {
  dsId: {
    type: DataTypes.STRING,
    primaryKey: true,
    autoIncrement: false,
    field: 'ds_id',
  },
  dsName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: false,
    field: 'ds_name',
  },
  dsType: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'ds_type',
  },
  dsDescription: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'ds_description',
  },
  status: {
    type: DataTypes.ENUM(
      EntityStatus.DRAFT,
      EntityStatus.PUBLISHED,
      EntityStatus.DEPRECATED,
      EntityStatus.ARCHIVED,
      EntityStatus.DELETED,
    ),
    allowNull: false,
    unique: false,
    field: 'status',
  },
  dsPromoText: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'ds_promo_text',
  },
  dsOwnerOrg: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'ds_owner_org',
  },
  dsUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'ds_url',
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
      DeployStates.DEPLOY_NA,
    ),
    allowNull: true,
    field: 'deploy_status',
  },
  dsHash: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'ds_hash',
  },
  dsTags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: true,
    field: 'ds_tags',
  },
  dsCustomAttrs: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'ds_custom_attrs',
  },
  dsVisibility: {
    type: DataTypes.ENUM(EntityVisibility.PRIVATE, EntityVisibility.PROTECTED),
    allowNull: false,
    field: 'ds_visibility',
  },
  governancePlatform: {
    type: DataTypes.ENUM(
      GovernancePlatform.NONE,
      GovernancePlatform.GOV,
      GovernancePlatform.OTHER,
    ),
    allowNull: false,
    field: 'governance_platform',
  },
  version: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: false,
    field: 'version',
    defaultValue: 0,
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'created_by',
  },
  updatedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'updated_by',
  },
  createdTimestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'created_timestamp',
  },
  updatedTimestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'updated_timestamp',
  },
  piiFree: {
    type: DataTypes.ENUM(
      MandatoryCustomAttributeValues.YES,
      MandatoryCustomAttributeValues.NO,
      MandatoryCustomAttributeValues.NOT_VERIFIED,
    ),
    allowNull: false,
    defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
    unique: false,
    field: 'pii_free',
  },
  hapFree: {
    type: DataTypes.ENUM(
      MandatoryCustomAttributeValues.YES,
      MandatoryCustomAttributeValues.NO,
      MandatoryCustomAttributeValues.NOT_VERIFIED,
    ),
    allowNull: false,
    defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
    unique: false,
    field: 'hap_free',
  },
  copyrightFree: {
    type: DataTypes.ENUM(
      MandatoryCustomAttributeValues.YES,
      MandatoryCustomAttributeValues.NO,
      MandatoryCustomAttributeValues.NOT_VERIFIED,
    ),
    allowNull: false,
    defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
    unique: false,
    field: 'copyright_free',
  },
};
