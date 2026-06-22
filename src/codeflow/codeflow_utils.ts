import * as log4js from 'log4js';
import { UpdateOptions, WhereOptions } from 'sequelize/types';

import { Dataset } from '../datasets/dataset';
import { Model } from '../models/model';
import {
  DeployStates,
  Entities,
  RecordIdMap,
  responseCodes,
  responseCodeToHttpStatusMapping,
} from '../constants/constants';
import { CustomError } from '../errors/custom_error';
import { IDataset, IDatasetUpdate } from '../datasets/idataset';
import { CreateMapFunction, UpdateMapFunction } from './function_types';
import { IModel } from '../models/imodel';
import { IRequestContext, IEntity, IDeployEntity } from './request_context';
import {
  IDatasetAccess,
  IDatasetAccessUpdate,
} from '../dataset_access/idataset_access';
import { DatasetAccess } from '../dataset_access/dataset_access';
import {
  IModelAccess,
  IModelAccessUpdate,
} from '../model_access/imodel_access';
import { ModelAccess } from '../model_access/model_access';

const logger = log4js.getLogger('BRAVE.AI');

const creationMap: { [key: string]: CreateMapFunction } = {
  [Entities.DATASETS]: async (payload: IDataset) =>
    await Dataset.create(payload),
  [Entities.MODELS]: async (payload: IModel) => await Model.create(payload),
  [Entities.MODEL_ACCESS]: async (payload: IModelAccess) =>
    await ModelAccess.create(payload),
  [Entities.DATASET_ACCESS]: async (payload: IDatasetAccess) =>
    await DatasetAccess.create(payload),
};

const updationMap: { [key: string]: UpdateMapFunction } = {
  [Entities.DATASETS]: async (
    payload: IDatasetUpdate,
    queryOptions: UpdateOptions,
  ) => {
    return Dataset.update(payload, queryOptions);
  },
  [Entities.MODELS]: async (payload: IModel, queryOptions: UpdateOptions) => {
    return Model.update(payload, queryOptions);
  },
  [Entities.MODEL_ACCESS]: async (
    payload: IModelAccessUpdate,
    queryOptions: UpdateOptions,
  ) => {
    return ModelAccess.update(payload, queryOptions);
  },
  [Entities.DATASET_ACCESS]: async (
    payload: IDatasetAccessUpdate,
    queryOptions: UpdateOptions,
  ) => {
    return await DatasetAccess.update(payload, queryOptions);
  },
};

export async function createEntity(
  type: string,
  ctx: IRequestContext,
): Promise<void> {
  try {
    logger.info(`CF_Utils#createEntity ${creationMap[type].name} `);
    await creationMap[type](ctx.payload);
  } catch (e) {
    logger.error(`CF_Utils#createEntity ${type}. DBError: ${e}`);
    throw new CustomError(e.message, responseCodes.E_DB_001);
  }
}

export function validateUpdateEntity(updateResult: [number, IEntity[]]) {
  logger.info(
    `CF_Utils#ValidateUpdateEntity.  Updated rows count: ${updateResult[0]} `,
  );
  if (!updateResult[0]) {
    throw new CustomError(
      responseCodeToHttpStatusMapping.E_VAL_007.message,
      responseCodes.E_VAL_007,
    );
  }
}

export async function updateEntity(type: Entities, ctx: IRequestContext) {
  try {
    logger.info(`CF_Utils#updateEntity ${updationMap[type].name} `);
    return await updationMap[type](ctx.payload, ctx.queryOptions);
  } catch (e) {
    logger.error(`CF_Utils#updateEntity ${type}. DBError: ${e.message}`);
    throw new CustomError(e.message, responseCodes.E_DB_001);
  }
}

// TODO: Update or deprecate this func since deploy status will be updated in the deploy monitor
// using `updateEntity` function
export async function updateDeployHash(type: Entities, ctx: IRequestContext) {
  try {
    logger.info(`CF_Utils#updateDeployHash ${type} ${ctx.deployHash}`);
    const entity: IDeployEntity = {
      deployHash: ctx.deployHash,
      deployStatus: DeployStates.PROCESSING,
    };

    logger.debug(`CF_Utils#updateDeployHash recordId ${ctx.recordId}`);
    const key = RecordIdMap[type];
    const whereCondition: WhereOptions = {};
    whereCondition[key] = ctx.recordId;

    const queryOptions: UpdateOptions = {
      where: whereCondition,
      returning: true,
    };

    return await updationMap[type](entity, queryOptions);
  } catch (e) {
    logger.error(`CF_Utils#updateDeployHash ${type}. DBError: ${e.message}`);
    throw new CustomError(e.message, responseCodes.E_DB_001);
  }
}
