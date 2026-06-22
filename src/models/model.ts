import {
  InferAttributes,
  InferCreationAttributes,
  Model as SequelizeModel,
  DataTypes,
} from 'sequelize';
import {
  MandatoryCustomAttributeValues,
  EntityVisibility,
  GovernancePlatform,
  EntityStatus,
  DeployStates,
} from '../constants/constants';

/**
 * Model class representing the structure of an Model.
 * Inherits from Model with inferred attributes and creation attributes.
 */
export class Model extends SequelizeModel<
  InferAttributes<Model>,
  InferCreationAttributes<Model>
> {
  declare modelId: string;
  declare modelName: string;
  declare modelDescription: string;
  declare modelPromoText: string;
  declare modelCardUrl: string;
  declare modelTags?: string[];
  declare piiFree: string;
  declare hapFree: string;
  declare copyrightFree: string;
  declare biasFree: string;
  declare modelCustomAttrs?: { key: string; value: string }[];
  declare modelOwnerOrg: string;
  declare modelVisibility: string;
  declare braveaiDsIds?: string[];
  declare otherDs?: string[];
  declare governancePlatform: string;
  declare status: string;
  declare deprecationDate?: Date;
  declare createdBy: string;
  declare updatedBy: string;
  declare deployHash?: string;
  declare deployStatus?: string;
  declare createdTimestamp?: Date;
  declare updatedTimestamp?: Date;
  declare version?: number;
}

export const MODEL_SCHEMA = {
  modelId: {
    type: DataTypes.STRING,
    primaryKey: true,
    autoIncrement: false,
    field: 'model_id',
  },
  modelName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'model_name',
  },
  modelDescription: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'model_description',
  },
  modelPromoText: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'model_promo_text',
  },
  modelCardUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'model_card_url',
  },
  modelTags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: true,
    field: 'model_tags',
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
  biasFree: {
    type: DataTypes.ENUM(
      MandatoryCustomAttributeValues.YES,
      MandatoryCustomAttributeValues.NO,
      MandatoryCustomAttributeValues.NOT_VERIFIED,
    ),
    allowNull: false,
    defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
    unique: false,
    field: 'bias_free',
  },
  modelCustomAttrs: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'model_custom_attrs',
  },
  modelOwnerOrg: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'model_owner_org',
  },
  modelVisibility: {
    type: DataTypes.ENUM(EntityVisibility.PRIVATE, EntityVisibility.PROTECTED),
    allowNull: true,
    field: 'model_visibility',
  },
  braveaiDsIds: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: true,
    field: 'braveai_ds_ids',
  },
  otherDs: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: true,
    field: 'other_ds',
  },
  governancePlatform: {
    type: DataTypes.ENUM(
      GovernancePlatform.NONE,
      GovernancePlatform.GOV,
      GovernancePlatform.OTHER,
    ),
    allowNull: false,
    field: 'governance_platform',
    defaultValue: 'none',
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
  deprecationDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'deprecation_date',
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
  version: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'version',
    defaultValue: 0,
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
};
