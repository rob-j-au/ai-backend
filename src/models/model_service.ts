import { CustomError } from '../errors/custom_error';
import { Model } from './model';
import * as log4js from 'log4js';
import { Entities, EntityStatus, responseCodes } from '../constants/constants';
import { FlowType } from '../codeflow/pipelines';
import { EntityCodeFlow } from '../codeflow/codeflow';
import { IRequestContext } from '../codeflow/request_context';
import { IModel } from './imodel';
import { WhereOptions } from 'sequelize';

const logger = log4js.getLogger('BRAVE.AI');

export class ModelService {
  /**
   * Creates a new AI Model instance
   * @throws {CustomError} Throws a custom error with a specific response code if a database
   * error occurs during the creation process.
   */
  async createModel(ctx: IRequestContext): Promise<void> {
    try {
      if (ctx.payload.status === EntityStatus.DRAFT) {
        await Model.create(ctx.payload);
      } else {
        const codeFlow = new EntityCodeFlow(FlowType.CREATE);
        await codeFlow.transition(Entities.MODELS, ctx);
      }
    } catch (e) {
      logger.error(`ModelService#createModel. DBError: ${e.message}`);
      throw new CustomError(e.message, responseCodes.E_DB_001);
    }
  }

  /**
   * Finds all models based on the provided where condition and attributes.
   *
   * @param {WhereOptions} [where] - An optional JSON string representing the where condition for filtering Models.
   * @param {string[]} [attributes] - An optional array of attributes to include in the query.
   * @param {string[]} [excludeAttributes] - An optional array of attributes to exclude from the query.
   * @returns {Promise<IModel[]>} - Returns an array of Models that match the condition.
   */
  async findAllModels(
    where?: WhereOptions,
    attributes?: string[],
    excludeAttributes?: string[],
  ): Promise<IModel[]> {
    const query = {};

    if (where) {
      query['where'] = where;
    }

    if (attributes) {
      query['attributes'] = attributes;
    } else if (excludeAttributes) {
      query['attributes'] = { exclude: excludeAttributes };
    }

    return Model.findAll({
      ...query,
      order: [['updated_timestamp', 'DESC']],
    });
  }

  /**
   * Finds a Model by a given where condition.
   *
   * @param {WhereOptions} where - The where condition for finding the Model.
   * @param {string[]} [attributes] - An optional array of attributes to include in the query.
   * @param {string[]} [excludeAttributes] - An optional array of attributes to exclude from the query.
   * @returns {Promise<Partial<IModel> | null>} - Returns a partial Model object or null if not found.
   */
  async findModelById(
    where: WhereOptions,
    attributes?: string[],
    excludeAttributes?: string[],
  ): Promise<Partial<IModel> | null> {
    const query: WhereOptions = {};

    query['where'] = where;

    if (attributes) {
      query['attributes'] = attributes;
    } else if (excludeAttributes) {
      query['attributes'] = { exclude: excludeAttributes };
    }

    return Model.findOne(query);
  }

  /**
   * Updates an existing Model.
   *
   * This function initiates the process of updating an Model by utilizing the
   * EntityCodeFlow transition for dataset update. The function handles errors that
   * might occur during the process and logs them for further investigation.
   *
   * @param {IRequestContext} ctx - The context for the current request, providing necessary
   *                                information and access to resources for Model update.
   *
   * @throws {CustomError} Throws a custom error with a specific response code if a database
   *                      error occurs during the update process.
   */
  async updateModel(ctx: IRequestContext): Promise<void> {
    try {
      if (ctx.payload.status === EntityStatus.DRAFT) {
        await Model.update(ctx.payload, ctx.queryOptions);
      } else {
        const codeFlow = new EntityCodeFlow(FlowType.UPDATE);
        await codeFlow.transition(Entities.MODELS, ctx);
      }
    } catch (error) {
      logger.error(`ModelService#updateModel. Error: ${error.message}`);
      throw error;
    }
  }
}
