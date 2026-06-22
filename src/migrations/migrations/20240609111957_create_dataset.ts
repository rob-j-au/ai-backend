import { QueryInterface, DataTypes } from 'sequelize';
import { PGTableNames } from '../../constants/constants';
import pgConfig from '../../pg_config';
import {
  DeployStates,
  EntityStatus,
  MandatoryCustomAttributeValues,
  EntityVisibility,
  GovernancePlatform,
} from '../../constants/constants';

const NODE_ENV = process.env.NODE_ENV || 'development';
const { schema } = pgConfig[NODE_ENV];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.createTable(
      { tableName: PGTableNames.DATASETS, schema: schema },
      {
        dsId: {
          type: Sequelize.STRING,
          primaryKey: true,
          autoIncrement: false,
          field: 'ds_id',
        },
        dsName: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'ds_name',
        },
        dsType: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'ds_type',
        },
        dsDescription: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'ds_description',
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
        dsPromoText: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'ds_promo_text',
        },
        dsOwnerOrg: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'ds_owner_org',
        },
        dsUrl: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'ds_url',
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
            DeployStates.DEPLOY_NA,
          ),
          allowNull: true,
          field: 'deploy_status',
        },
        dsHash: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'ds_hash',
        },
        dsTags: {
          type: Sequelize.ARRAY(Sequelize.STRING),
          allowNull: true,
          field: 'ds_tags',
        },
        dsCustomAttrs: {
          type: Sequelize.JSON,
          allowNull: true,
          field: 'ds_custom_attrs',
        },
        dsVisibility: {
          type: Sequelize.ENUM(
            EntityVisibility.PRIVATE,
            EntityVisibility.PROTECTED,
          ),
          allowNull: false,
          field: 'ds_visibility',
        },
        governancePlatform: {
          type: Sequelize.ENUM(
            GovernancePlatform.NONE,
            GovernancePlatform.GOV,
            GovernancePlatform.OTHER,
          ),
          allowNull: false,
          field: 'governance_platform',
        },
        version: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'version',
          defaultValue: 0,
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
      },
    );
  },

  async down(queryInterface, _Sequelize: typeof DataTypes) {
    await queryInterface.dropTable({
      tableName: PGTableNames.DATASETS,
      schema: schema,
    });
  },
};
