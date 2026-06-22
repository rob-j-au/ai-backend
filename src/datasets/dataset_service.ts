import { Dataset } from './dataset';
import { IDataset, IDatasetExtended } from './idataset';
import * as log4js from 'log4js';
import { CustomError } from '../errors/custom_error';
import {
  Entities,
  responseCodes,
  EntityStatus,
  responseCodeToHttpStatusMapping,
} from '../constants/constants';
import { EntityCodeFlow } from '../codeflow/codeflow';
import { FlowType } from '../codeflow/pipelines';
import { IRequestContext } from '../codeflow/request_context';
import { WhereOptions, FindOptions, Op, IncludeOptions } from 'sequelize';
import { RepositoryHelper } from '../helpers/repository_helper';
import { DatasetAccess } from '../dataset_access/dataset_access';
import { PendingDeploy } from '../casper/interfaces';
import { getPendingDeploys } from './get_pending_deploys';

const logger = log4js.getLogger('BRAVE.AI');

export class DatasetService {
  /**
   * Creates a new dataset
   * @throws {CustomError} Throws a custom error with a specific response code if a database
   * error occurs during the creation process.
   */
  async createDataset(ctx: IRequestContext): Promise<void> {
    try {
      if (ctx.payload.status === EntityStatus.DRAFT) {
        await Dataset.create(ctx.payload);
      } else {
        const codeFlow = new EntityCodeFlow(FlowType.CREATE);
        await codeFlow.transition(Entities.DATASETS, ctx);
      }
    } catch (e) {
      logger.error(`DatasetService#createDataset :: DBError: ${e.message}`);
      throw new CustomError(e.message, responseCodes.E_DB_001);
    }
  }

  /**
   * Finds all datasets based on the provided where condition and attributes.
   *
   * @param {WhereOptions} [where] - An optional JSON string representing the where condition for filtering datasets.
   * @param {string[]} [attributes] - An optional array of attributes to include in the query.
   * @param {string[]} [excludeAttributes] - An optional array of attributes to exclude from the query.
   * @returns {Promise<IDataset[]>} - Returns an array of datasets that match the condition.
   */
  async findAllDatasets(
    where?: WhereOptions,
    attributes?: string[],
    excludeAttributes?: string[],
  ): Promise<IDataset[]> {
    const query: FindOptions = {};
    if (where) {
      query['where'] = where;
    }
    if (attributes) {
      query['attributes'] = attributes;
    } else if (excludeAttributes) {
      query['attributes'] = { exclude: excludeAttributes };
    }
    const result = await Dataset.findAll({
      ...query,
      order: [['updated_timestamp', 'DESC']],
    });
    return result;
  }

  /**
   * Finds a dataset by a given where condition.
   *
   * @param {WhereOptions} where - The where condition for finding the dataset.
   * @param {string[]} [attributes] - An optional array of attributes to include in the query.
   * @param {string[]} [excludeAttributes] - An optional array of attributes to exclude from the query.
   * @returns {Promise<Partial<IDataset> | null>} - Returns a partial dataset object or null if not found.
   */
  async findDatasetById(
    where: WhereOptions,
    attributes?: string[],
    excludeAttributes?: string[],
  ): Promise<Partial<IDataset> | null> {
    const query: FindOptions = {};
    query['where'] = where;
    if (attributes) {
      query['attributes'] = attributes;
    } else if (excludeAttributes) {
      query['attributes'] = { exclude: excludeAttributes };
    }
    const result = await Dataset.findOne(query);
    return result;
  }

  /**
   * Returns pending deploy hashes
   * @returns pending deploy array
   */
  async getPendingDeploys(): Promise<PendingDeploy[]> {
    return getPendingDeploys();
  }

  /**
   * Updates a new dataset.
   *
   * This function initiates the process of updating a dataset by utilizing the
   * EntityCodeFlow transition for dataset update. The function handles errors that
   * might occur during the process and logs them for further investigation.
   *
   * @param {IRequestContext} ctx - The context for the current request, providing necessary
   *                                information and access to resources for dataset update.
   *
   * @throws {CustomError} Throws a custom error with a specific response code if a database
   *                      error occurs during the update process.
   */
  async updateDataset(ctx: IRequestContext): Promise<void> {
    try {
      if (ctx.payload.status === EntityStatus.DRAFT) {
        const updateResult = await Dataset.update(
          ctx.payload,
          ctx.queryOptions,
        );
        if (!updateResult[0]) {
          throw new CustomError(
            responseCodeToHttpStatusMapping.E_VAL_007.message,
            responseCodes.E_VAL_007,
          );
        }
      } else {
        const codeFlow = new EntityCodeFlow(FlowType.UPDATE);
        await codeFlow.transition(Entities.DATASETS, ctx);
      }
    } catch (error) {
      logger.error(`DatasetService#updateDataset. Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Finds all datasets owned by other orgs for which logged in user's org has approved access
   *
   * @param {string} [loggedInUserOrg] - logged in user's org.
   * @returns {Promise<IDatasetExtended[]>} - Returns an array of datasets that match the condition.
   */
  async findAllExternalDatasetsWithApprovedAccess(
    loggedInUserOrg: string,
  ): Promise<Partial<IDatasetExtended>[] | null> {
    const where: WhereOptions = {
      dsOwnerOrg: { [Op.ne]: loggedInUserOrg },
    };
    const attributes: string[] = [
      'dsId',
      'dsName',
      'dsDescription',
      'dsPromoText',
      'dsUrl',
      'status',
      'dsVisibility',
      'dsOwnerOrg',
      'dsTags',
      'dsCustomAttrs',
      'dsHash',
    ];

    const include: IncludeOptions = {
      model: DatasetAccess,
      attributes: [
        'dsAccessId',
        'status',
        'requestorOrg',
        'requestorId',
        'dsOwnerOrg',
      ],
      where: {
        status: {
          [Op.eq]: 'approved',
        },
      },
    };

    const result = await RepositoryHelper.findAllDatasetsIncludeAssociations(
      where,
      attributes,
      null,
      include,
      'updatedTimestamp',
      'desc',
    );

    return result;
  }
}

export const datasetService = new DatasetService();
