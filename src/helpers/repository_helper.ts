import { Dataset, DATASET_SCHEMA } from '../datasets/dataset';
import { Model, MODEL_SCHEMA } from '../models/model';
import { ModelAccess, MODEL_ACCESS_SCHEMA } from '../model_access/model_access';
import sequelizeConnection from './sequelize_helper';
import { PGTableNames } from '../constants/constants';
import pg_config from '../pg_config';

const NODE_ENV = process.env.NODE_ENV || 'development';
const { schema } = pg_config[NODE_ENV];

import {
  DatasetAccess,
  DATASET_ACCESS_SCHEMA,
} from '../dataset_access/dataset_access';
import { WhereOptions, FindOptions, IncludeOptions } from 'sequelize';
import { IDatasetExtended } from '../datasets/idataset';

export class RepositoryHelper {
  public static async initRepositories(
    createTable: boolean = false,
  ): Promise<void> {
    await sequelizeConnection.authenticate();

    Dataset.init(DATASET_SCHEMA, {
      sequelize: sequelizeConnection,
      timestamps: true,
      tableName: PGTableNames.DATASETS,
      schema: schema,
      updatedAt: 'updated_timestamp',
      createdAt: 'created_timestamp',
    });

    DatasetAccess.init(DATASET_ACCESS_SCHEMA, {
      sequelize: sequelizeConnection,
      timestamps: true,
      tableName: PGTableNames.DATASET_ACCESS,
      schema: schema,
      updatedAt: 'updatedTimestamp',
      createdAt: 'requestedTimestamp',
    });

    Dataset.hasMany(DatasetAccess, {
      foreignKey: 'ds_id',
    });
    DatasetAccess.belongsTo(Dataset, {
      foreignKey: 'ds_id',
    });

    Model.init(MODEL_SCHEMA, {
      sequelize: sequelizeConnection,
      timestamps: true,
      tableName: PGTableNames.MODELS,
      schema: schema,
      updatedAt: 'updatedTimestamp',
      createdAt: 'createdTimestamp',
    });

    ModelAccess.init(MODEL_ACCESS_SCHEMA, {
      sequelize: sequelizeConnection,
      timestamps: true,
      tableName: PGTableNames.MODEL_ACCESS,
      schema: schema,
      updatedAt: 'updatedTimestamp',
      createdAt: 'requestedTimestamp',
    });

    Model.hasMany(ModelAccess, {
      foreignKey: 'model_id',
    });
    ModelAccess.belongsTo(Model, {
      foreignKey: 'model_id',
    });
    // TODO Remove this once sequelize migration is integrated in CICD pipeline
    if (createTable) await sequelizeConnection.sync({ alter: true });
  }

  public static async findAllDatasetsIncludeAssociations(
    where?: WhereOptions,
    attributes?: Array<string>,
    excludeAttributes?: Array<string>,
    include?: IncludeOptions,
    orderOn?: string,
    order?: string,
    limit?: number,
  ): Promise<Partial<IDatasetExtended>[] | null> {
    const query: FindOptions = {};

    if (where) {
      query['where'] = where;
    }

    if (attributes) {
      query['attributes'] = attributes;
    } else if (excludeAttributes) {
      query['attributes'] = { exclude: excludeAttributes };
    }

    if (limit) {
      query['limit'] = limit;
    }

    if (order) {
      query['order'] = [[orderOn, order]];
    }

    if (include) {
      query['include'] = include;
    }

    const result = await Dataset.findAll(query);
    return result;
  }
}
