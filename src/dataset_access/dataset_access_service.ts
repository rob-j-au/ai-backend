import { DatasetAccess } from './dataset_access';
import * as log4js from 'log4js';
import { CustomError } from '../errors/custom_error';
import { Entities, responseCodes } from '../constants/constants';
import { FlowType } from '../codeflow/pipelines';
import { EntityCodeFlow } from '../codeflow/codeflow';
import { IRequestContext } from '../codeflow/request_context';
import { IDatasetAccess } from './idataset_access';
import { WhereOptions, FindOptions } from 'sequelize';

const logger = log4js.getLogger('BRAVE.AI');

export class DatasetAccessService {
  /**
   * Create dataset access request
   * @returns {Object} Formatted datasetAccess Object
   */

  async requestDatasetAccess(ctx: IRequestContext): Promise<void> {
    try {
      const codeFlow = new EntityCodeFlow(FlowType.CREATE);
      await codeFlow.transition(Entities.DATASET_ACCESS, ctx);
    } catch (e) {
      logger.error(
        `DatasetAccessService#requestDatasetAccess :: DBError: ${e.message}`,
      );
      throw new CustomError(e.message, responseCodes.E_DB_001);
    }
  }

  /**
   * Get all dataset access records from DB
   * @returns {array} result
   * e.g 'data[]'
   */
  async findAllDatasetAccessRecords(
    where?: WhereOptions,
    attributes?: Array<string>,
    excludeAttributes?: Array<string>,
    orderOn?: string,
    order?: string,
    limit?: number,
  ): Promise<IDatasetAccess[]> {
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

    return DatasetAccess.findAll(query);
  }

  /**
   * Updates a dataset access request.
   *
   * This function initiates the process of updating a dataset access by utilizing the
   * EntityCodeFlow transition for dataset access update. The function handles errors that
   * might occur during the process and logs them for further investigation.
   * This function handles approve/reject/revoke of dataset access request.
   * @param {IRequestContext} ctx - The context for the current request, providing necessary
   *                                information and access to resources for dataset access update.
   *
   * @throws {CustomError} Throws a custom error with a specific response code if a database
   *                      error occurs during the update process.
   */

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async updateDatasetAccess(ctx: IRequestContext): Promise<void> {
    try {
      const codeFlow = new EntityCodeFlow(FlowType.UPDATE);
      await codeFlow.transition(Entities.DATASET_ACCESS, ctx);
    } catch (error) {
      logger.error(
        `DatasetAccessService#updateDatasetAccess. Error: ${error.message}`,
      );
      throw error;
    }
  }
  /*
   * Get only one dataset access record based on given condition. If there is possibility of `where` condition
   * returning more than one record, add `limit=1`.
   * @param {object} condition - Sequel query with condition to retrieve specific dataset access record
   * @param {Array<string>} attributes - Optional: Array of attributes to include in the result
   * @returns {Promise<IDatasetAccess | null>} result
   * e.g 'data'
   */
  async findOneDatasetAccessRecord(
    where: WhereOptions,
    attributes?: Array<string>,
    excludeAttributes?: Array<string>,
    orderOn?: string,
    order?: string,
    limit?: number,
  ): Promise<Partial<IDatasetAccess> | null> {
    const query: FindOptions = { where };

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

    return DatasetAccess.findOne(query);
  }
}
