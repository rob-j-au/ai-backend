import { ModelAccess } from './model_access';
import * as log4js from 'log4js';
import { CustomError } from '../errors/custom_error';
import { Entities, EntityStatus, responseCodes } from '../constants/constants';
import { FlowType } from '../codeflow/pipelines';
import { EntityCodeFlow } from '../codeflow/codeflow';
import { IRequestContext } from '../codeflow/request_context';
import { IModelAccess } from './imodel_access';
import { WhereOptions, FindOptions } from 'sequelize';

const logger = log4js.getLogger('BRAVE.AI');

export class ModelAccessService {
  /**
   * Create AI Model access request
   * @returns {Object} Formatted ModelAccess Object
   */

  async requestModelAccess(ctx: IRequestContext): Promise<void> {
    try {
      if (ctx.payload.status === EntityStatus.DRAFT) {
        await ModelAccess.create(ctx.payload);
      } else {
        const codeFlow = new EntityCodeFlow(FlowType.CREATE);
        await codeFlow.transition(Entities.MODEL_ACCESS, ctx);
      }
    } catch (e) {
      logger.error(
        `ModelAccessService#requestModelAccess :: DBError: ${e.message}`,
      );
      throw new CustomError(e.message, responseCodes.E_DB_001);
    }
  }

  /**
   * Get all model access records from DB
   * @returns {array} result
   * e.g 'data[]'
   */
  async findAllModelAccessRecords(
    where?: WhereOptions,
    attributes?: Array<string>,
    excludeAttributes?: Array<string>,
    orderOn?: string,
    order?: string,
    limit?: number,
  ): Promise<IModelAccess[]> {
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

    return ModelAccess.findAll(query);
  }

  /*
   * Get only one model access record based on given condition. If there is possibility of `where` condition
   * returning more than one record, add `limit=1`.
   * @param {object} condition - Sequel query with condition to retrieve specific model access record
   * @param {Array<string>} attributes - Optional: Array of attributes to include in the result
   * @returns {Promise<IModelAccess | null>} result
   * e.g 'data'
   */
  async findOneModelAccessRecord(
    where: WhereOptions,
    attributes?: Array<string>,
    excludeAttributes?: Array<string>,
    orderOn?: string,
    order?: string,
    limit?: number,
  ): Promise<Partial<IModelAccess> | null> {
    const query: FindOptions = {};
    query['where'] = where;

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

    const result = await ModelAccess.findOne(query);
    return result;
  }

  /**
   * Updates a Model access request.
   *
   * This function initiates the process of updating a model access by utilizing the
   * EntityCodeFlow transition for model access update. The function handles errors that
   * might occur during the process and logs them for further investigation.
   * This function handles approve/reject/revoke of model access request.
   * @param {IRequestContext} ctx - The context for the current request, providing necessary
   *                                information and access to resources for model access update.
   *
   * @throws {CustomError} Throws a custom error with a specific response code if a database
   *                      error occurs during the update process.
   */
  async updateModelAccess(ctx: IRequestContext): Promise<void> {
    try {
      if (ctx.payload.status === EntityStatus.DRAFT) {
        await ModelAccess.update(ctx.payload, ctx.queryOptions);
      } else {
        const codeFlow = new EntityCodeFlow(FlowType.UPDATE);
        await codeFlow.transition(Entities.MODEL_ACCESS, ctx);
      }
    } catch (error) {
      logger.error(
        `ModelAccessService#updateModelAccess. Error: ${error.message}`,
      );
      throw error;
    }
  }
}
