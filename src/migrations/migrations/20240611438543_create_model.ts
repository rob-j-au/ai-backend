import { QueryInterface, DataTypes } from 'sequelize';
import { PGTableNames } from '../../constants/constants';
import pg_config from '../../pg_config';
import {
  DeployStates,
  EntityStatus,
  MandatoryCustomAttributeValues,
  EntityVisibility,
  GovernancePlatform,
} from '../../constants/constants';

const NODE_ENV = process.env.NODE_ENV || 'development';
const { schema } = pg_config[NODE_ENV];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.createTable(
      { tableName: PGTableNames.MODELS, schema: schema },
      {
        modelId: {
          type: Sequelize.STRING,
          primaryKey: true,
          autoIncrement: false,
          field: 'model_id',
        },
        modelName: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'model_name',
        },
        modelDescription: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'model_description',
        },
        modelPromoText: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'model_promo_text',
        },
        modelCardUrl: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'model_card_url',
        },
        modelTags: {
          type: Sequelize.ARRAY(Sequelize.STRING),
          allowNull: true,
          field: 'model_tags',
        },
        piiFree: {
          type: Sequelize.ENUM(
            MandatoryCustomAttributeValues.YES,
            MandatoryCustomAttributeValues.NO,
            MandatoryCustomAttributeValues.NOT_VERIFIED,
          ),
          allowNull: false,
          defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
          field: 'pii_free',
        },
        hapFree: {
          type: Sequelize.ENUM(
            MandatoryCustomAttributeValues.YES,
            MandatoryCustomAttributeValues.NO,
            MandatoryCustomAttributeValues.NOT_VERIFIED,
          ),
          allowNull: false,
          defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
          field: 'hap_free',
        },
        copyrightFree: {
          type: Sequelize.ENUM(
            MandatoryCustomAttributeValues.YES,
            MandatoryCustomAttributeValues.NO,
            MandatoryCustomAttributeValues.NOT_VERIFIED,
          ),
          allowNull: false,
          defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
          field: 'copyright_free',
        },
        biasFree: {
          type: Sequelize.ENUM(
            MandatoryCustomAttributeValues.YES,
            MandatoryCustomAttributeValues.NO,
            MandatoryCustomAttributeValues.NOT_VERIFIED,
          ),
          allowNull: false,
          defaultValue: MandatoryCustomAttributeValues.NOT_VERIFIED,
          field: 'bias_free',
        },
        modelCustomAttrs: {
          type: Sequelize.JSON,
          allowNull: true,
          field: 'model_custom_attrs',
        },
        modelOwnerOrg: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'model_owner_org',
        },
        modelVisibility: {
          type: Sequelize.ENUM(
            EntityVisibility.PRIVATE,
            EntityVisibility.PROTECTED,
          ),
          allowNull: true,
          field: 'model_visibility',
        },
        braveaiDsIds: {
          type: Sequelize.ARRAY(Sequelize.STRING),
          allowNull: true,
          field: 'braveai_ds_ids',
        },
        otherDs: {
          type: Sequelize.ARRAY(Sequelize.STRING),
          allowNull: true,
          field: 'other_ds',
        },
        governancePlatform: {
          type: Sequelize.ENUM(
            GovernancePlatform.NONE,
            GovernancePlatform.GOV,
            GovernancePlatform.OTHER,
          ),
          allowNull: false,
          field: 'governance_platform',
          defaultValue: 'none',
        },
        status: {
          type: Sequelize.ENUM(
            EntityStatus.DRAFT,
            EntityStatus.PUBLISHED,
            EntityStatus.DEPRECATED,
            EntityStatus.ARCHIVED,
            EntityStatus.DELETED,
          ),
          allowNull: false,
          field: 'status',
        },
        deprecationDate: {
          type: Sequelize.DATE,
          allowNull: true,
          field: 'deprecation_date',
        },
        createdBy: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'created_by',
        },
        updatedBy: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'updated_by',
        },
        deployHash: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'deploy_hash',
        },
        deployStatus: {
          type: Sequelize.ENUM(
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
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'version',
          defaultValue: 0,
        },
        createdTimestamp: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
          field: 'created_timestamp',
        },
        updatedTimestamp: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
          field: 'updated_timestamp',
        },
      },
    );
  },

  async down(queryInterface, _Sequelize: typeof DataTypes) {
    await queryInterface.dropTable({
      tableName: PGTableNames.MODELS,
      schema: schema,
    });
  },
};
