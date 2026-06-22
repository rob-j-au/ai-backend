import { Request, Response } from 'express';
import { IDataset, IDatasetUpdate } from './idataset';
import { DatasetService } from './dataset_service';
import { CommonUtils } from '../utils/common_utils';
import {
  responseCodes,
  httpStatusCodes,
  responseCodeToHttpStatusMapping,
  EntityStatus,
  DeployStates,
} from '../constants/constants';
import { CustomError } from '../errors/custom_error';
import * as log4js from 'log4js';
import { Op, WhereOptions } from 'sequelize';
import { UpdateOptions } from 'sequelize/types';
import { IRequestContext } from '../codeflow/request_context';

const logger = log4js.getLogger('BRAVE.AI');

/**
 * Controller for manage all Dataset operations.
 */
export class DatasetController {
  private datasetService: DatasetService;
  constructor(datasetService: DatasetService) {
    this.datasetService = datasetService;
  }

  /**
   * Controller function to validate req and create Dataset.In case of success,
   * Response with status code (201) and created dataset ID in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public createDataset = async (req: Request, res: Response): Promise<void> => {
    const dataset: IDataset = req.body;
    dataset.dsId = CommonUtils.getUniqueId('DS');
    dataset.createdBy = req.userId;
    dataset.updatedBy = req.userId;
    dataset.dsOwnerOrg = req.orgId;
    dataset.deployStatus =
      dataset.status !== EntityStatus.DRAFT
        ? DeployStates.UNPROCESSED
        : DeployStates.DEPLOY_NA;

    try {
      const ctx: IRequestContext = {
        recordId: dataset.dsId,
        payload: dataset,
        isEncryptionRequired: false,
        orgId: req.orgId,
      };
      await this.datasetService.createDataset(ctx);

      logger.info(
        `DatasetController#createDataset :: Dataset record has been inserted: `,
        responseCodeToHttpStatusMapping.S_001.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_001, {
        dsId: dataset.dsId,
      });
      res.status(httpStatusCodes.HTTP_CREATED).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#createDataset :: Failed to create a dataset with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and get Datasets based on the provided condition.In case of success,
   * Response with status code (200) and datasets in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getAllExternalDatasets = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where: WhereOptions = {
        dsOwnerOrg: {
          [Op.ne]: req.orgId,
        },
        status: 'published',
        dsVisibility: 'protected',
      };

      const data = await this.datasetService.findAllDatasets(where);
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetController#getAllExternalDatasets :: Successfully returned data for all datasets: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getAllExternalDatasets :: Failed to fetch dataset result with error: `,
        err.message,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.E_DB_001,
        [],
      );
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and get Datasets based on the provided condition.In case of success,
   * Response with status code (200) and datasets in casper response object. In case of failure, Response with error status code with error message.
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getAllDatasetsByOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        dsOwnerOrg: req.orgId,
        status: {
          [Op.not]: [EntityStatus.ARCHIVED, EntityStatus.DELETED],
        },
      };

      const data = await this.datasetService.findAllDatasets(where);
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetController#getAllDatasetsByOrg :: Successfully returned data for all datasets: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getAllDatasetsByOrg :: Failed to fetch dataset result with error: `,
        err.message,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.E_DB_001,
        [],
      );
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and get Datasets by dataset ID. In case of success,
   * Response with status code (200) and dataset in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getDatasetById = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const condition: WhereOptions = {
        dsId: req.params.id,
        [Op.or]: [
          {
            dsOwnerOrg: req.orgId,
          },
          {
            dsVisibility: 'protected',
            status: 'published',
          },
        ],
      };
      const dataset = await this.datasetService.findDatasetById(condition);

      if (!dataset) {
        logger.info(
          `DatasetController#getDatasetById :: Dataset details not found for datasetId :${req.params.id} `,
          responseCodeToHttpStatusMapping.S_002.message,
        );
        const responseObj = CommonUtils.createResponseBody(
          responseCodes.S_002,
          [],
        );
        res.status(httpStatusCodes.HTTP_NOTFOUND).send(responseObj);
        return;
      }
      logger.info(
        `DatasetController#getDatasetById :: Successfully returned data for datasetId :${req.params.id} `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, [
        dataset,
      ]);
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getDatasetById :: Failed to fetch dataset result with error: `,
        err.message,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.E_DB_001,
        [],
      );
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and update Dataset.In case of success,
   * Response with status code (200) and created dataset ID in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public updateDataset = async (req: Request, res: Response): Promise<void> => {
    const dataset = req.body;
    try {
      const dataToUpdate: IDatasetUpdate = {
        ...dataset,
        version: Number(dataset.version) + 1,
        deployStatus:
          dataset.status !== EntityStatus.DRAFT
            ? DeployStates.UNPROCESSED
            : DeployStates.DEPLOY_NA,
      };
      const whereCondition: WhereOptions = {
        dsId: req.params.id,
        version: dataset.version,
        dsOwnerOrg: req.orgId,
      };
      const queryOptions: UpdateOptions = {
        where: whereCondition,
        returning: true,
      };
      // Proceed with updating the dataset
      const ctx: IRequestContext = {
        payload: dataToUpdate,
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: queryOptions,
      };
      logger.info(
        `DatasetController#updateDataset :: Dataset update started for record :${req.params.id} `,
      );

      await this.datasetService.updateDataset(ctx);
      logger.info(
        `DatasetController#updateDataset :: Dataset record has been updated:`,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, {
        dsId: req.params.id,
      });
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#updateDataset :: Failed to update dataset with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and get external published datasets for which my org has 'approved' access.In case of success,
   * Response with status code (200) and datasets in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getAllExternalDatasetsAccessibleToMyOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const data =
        await this.datasetService.findAllExternalDatasetsWithApprovedAccess(
          req.orgId,
        );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetController#getAllExternalDatasetsAccessibleToMyOrg :: Successfully returned data for all external datasets accessible to org ${req.orgId}: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getAllExternalDatasetsAccessibleToMyOrg :: Failed to fetch dataset result with error: ${err.message}`,
        err.message,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.E_DB_001,
        [],
      );
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };
}
