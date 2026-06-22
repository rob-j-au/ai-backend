import * as log4js from 'log4js';

import { Entities, responseCodes } from '../constants/constants';
import { CustomError } from '../errors/custom_error';
import { bcServiceInstance } from '../casper/blockchain_service';
import { IRequestContext } from './request_context';
import config from '@/config';
import { IDataset } from '@/datasets/idataset';
import { IModel, IModelUpdate } from '@/models/imodel';
import { IModelAccess, IModelAccessUpdate } from '@/model_access/imodel_access';
import {
  IDatasetAccess,
  IDatasetAccessUpdate,
} from '@/dataset_access/idataset_access';

const logger = log4js.getLogger('BRAVE.AI');

const bcCreationMap = {
  [Entities.DATASETS]: async (ctx: IRequestContext<IDataset>) =>
    await bcServiceInstance.createDataset(ctx),
  [Entities.MODELS]: async (ctx: IRequestContext<IModel>) =>
    await bcServiceInstance.createModel(ctx),
  [Entities.MODEL_ACCESS]: async (ctx: IRequestContext<IModelAccess>) =>
    await bcServiceInstance.requestModelAccess(ctx),
  [Entities.CONTEXTS]: async (ctx: IRequestContext) =>
    await bcServiceInstance.createModelContext(ctx),
  [Entities.DATASET_ACCESS]: async (ctx: IRequestContext<IDatasetAccess>) =>
    await bcServiceInstance.requestDatasetAccess(ctx),
} as const;

const bcUpdationMap = {
  [Entities.DATASETS]: async (ctx: IRequestContext) =>
    await bcServiceInstance.updateDataset(ctx),
  [Entities.MODELS]: async (ctx: IRequestContext<IModelUpdate>) =>
    await bcServiceInstance.updateModel(ctx),
  [Entities.MODEL_ACCESS]: async (ctx: IRequestContext<IModelAccessUpdate>) =>
    await bcServiceInstance.updateModelAccess(ctx),
  [Entities.CONTEXTS]: async (ctx: IRequestContext) =>
    await bcServiceInstance.updateModelContext(ctx),
  [Entities.DATASET_ACCESS]: async (
    ctx: IRequestContext<IDatasetAccessUpdate>,
  ) => await bcServiceInstance.updateDatasetAccess(ctx),
} as const;

export async function createBlockchainEntity(
  type: Entities,
  ctx: IRequestContext,
): Promise<string> {
  try {
    logger.info(`CF_Utils#createBlockchainEntity ${bcCreationMap[type].name} `);
    return await bcCreationMap[type](ctx);
  } catch (e) {
    logger.error(`CF_Utils#createBlockchainEntity ${type}. DBError: ${e}`);
    throw new CustomError(e.message, responseCodes.E_DB_001);
  }
}

export async function updateBlockchainEntity(
  type: Entities,
  ctx: IRequestContext,
): Promise<string> {
  try {
    logger.info(`CF_Utils#updateBlockchainEntity ${bcUpdationMap[type].name} `);
    return await bcUpdationMap[type](ctx);
  } catch (e) {
    logger.error(`CF_Utils#updateBlockchainEntity ${type}. DBError: ${e}`);
    throw new CustomError(e.message, responseCodes.E_DB_001);
  }
}

export async function getPublicKey(
  type: Entities,
  ctx: IRequestContext,
): Promise<string> {
  logger.info(`CF_Utils#getPublicKey ${type}, ${ctx}`);
  // TODO: Update this once user orgainzation is implemented
  return config.casper.privateKey.publicKey.toHex(false);
}

export async function constructBlockchainPayload(
  type: Entities,
  ctx: IRequestContext,
): Promise<unknown> {
  logger.info(
    `CF_Utils#constructBlockchainPayload ${type}, ${ctx.orgPublicKey}`,
  );
  const bcPayload = ctx.payload;

  // TODO: Handle encryption here

  return bcPayload;
}
