import { QueryInterface, DataTypes } from 'sequelize';
import { PGTableNames } from '../../constants/constants';
import pgConfig from '../../pg_config';
import { DeployStates, AccessRequestStatus } from '../../constants/constants';

const NODE_ENV = process.env.NODE_ENV || 'development';
const { schema } = pgConfig[NODE_ENV];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.createTable(
      { tableName: PGTableNames.DATASET_ACCESS, schema: schema },
      {
        dsAccessId: {
          type: Sequelize.STRING,
          primaryKey: true,
          autoIncrement: false,
          field: 'ds_access_id',
        },
        dsId: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'ds_id',
          references: {
            model: {
              tableName: PGTableNames.DATASETS,
              schema: schema,
            },
            key: 'ds_id',
          },
        },
        dsName: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'ds_name',
        },
        dsOwnerOrg: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'ds_owner_org',
        },
        requestorId: {
          type: Sequelize.STRING,
          allowNull: false,
          field: 'requestor_id',
        },
        requestorOrg: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'requestor_org',
        },
        updatedBy: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'updated_by',
        },
        status: {
          type: Sequelize.ENUM(
            AccessRequestStatus.NONE,
            AccessRequestStatus.SUBMITTED,
            AccessRequestStatus.APPROVED,
            AccessRequestStatus.REJECTED,
            AccessRequestStatus.REVOKED,
            AccessRequestStatus.CANCELLED,
          ),
          allowNull: false,
          field: 'status',
        },
        requestorComments: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'requestor_comments',
        },
        approverComments: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'approver_comments',
        },
        revocationComments: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'revocation_comments',
        },
        cancellationComments: {
          type: Sequelize.STRING,
          allowNull: true,
          field: 'cancellation_comments',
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
        requestedTimestamp: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
          field: 'requested_timestamp',
        },
        updatedTimestamp: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
          field: 'updated_timestamp',
        },
        version: {
          type: Sequelize.INTEGER,
          allowNull: false,
          field: 'version',
          defaultValue: 0,
        },
      },
    );
  },

  async down(queryInterface, _Sequelize: typeof DataTypes) {
    await queryInterface.dropTable({
      tableName: PGTableNames.DATASET_ACCESS,
      schema: schema,
    });
  },
};
