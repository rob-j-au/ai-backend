import { Request, Response } from 'express';
import { IDatasetAccess, IDatasetAccessUpdate } from './idataset_access';
import { DatasetAccessService } from './dataset_access_service';
import { CommonUtils } from '../utils/common_utils';
import {
  responseCodes,
  httpStatusCodes,
  responseCodeToHttpStatusMapping,
  EntityPrefixes,
  AccessRequestStatus,
  DeployStates,
} from '../constants/constants';
import { CustomError } from '../errors/custom_error';

import * as log4js from 'log4js';
import { IRequestContext } from '../codeflow/request_context';
import { Op, WhereOptions } from 'sequelize';
import { UpdateOptions } from 'sequelize/types';
const logger = log4js.getLogger('BRAVE.AI');

/**
 * Controller for manage all Dataset operations.
 */
export class DatasetAccessController {
  private dsAccessService: DatasetAccessService;
  constructor(dsAccessService: DatasetAccessService) {
    this.dsAccessService = dsAccessService;
  }

  /**
   * Controller function to validate req and create Dataset Access Request
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public requestDatasetAccess = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const datasetAccess: IDatasetAccess = req.body;
    datasetAccess.dsAccessId = CommonUtils.getUniqueId(
      EntityPrefixes.DATASET_ACCESS,
    );
    datasetAccess.requestorId = req.userId;
    datasetAccess.updatedBy = req.userId;
    datasetAccess.requestorOrg = req.orgId;
    datasetAccess.deployStatus = DeployStates.UNPROCESSED;
    try {
      const ctx: IRequestContext = {
        recordId: datasetAccess.dsAccessId,
        payload: datasetAccess,
        orgId: req.orgId,
        isEncryptionRequired: false,
      };
      await this.dsAccessService.requestDatasetAccess(ctx);

      logger.info(
        `DatasetAccessController#requestDatasetAccess :: datasetAccessRequest record has been inserted: `,
        responseCodeToHttpStatusMapping.S_001.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_001, {
        dsAccessId: datasetAccess.dsAccessId,
      });
      res.status(httpStatusCodes.HTTP_CREATED).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetAccessController#requestDatasetAccess :: Failed to create a datasetAccessRequest with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and process Dataset Access Request(Approve/Reject/Revoke)
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public processDatasetAccessRequest = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const dsAccessId = req.params.id;
    const status = req.body.status;
    const comments = req.body.comments;
    const version = req.body.version;
    logger.debug(
      `DatasetAccessController#processDatasetAccessRequest :: Dataset Access Request processing started for record :${dsAccessId} `,
    );
    try {
      const dataToUpdate: IDatasetAccessUpdate = {
        status: status,
        version: Number(version) + 1,
        approverComments:
          status === AccessRequestStatus.APPROVED ||
          status === AccessRequestStatus.REJECTED
            ? comments
            : undefined,
        revocationComments:
          status == AccessRequestStatus.REVOKED ? comments : undefined,
        updatedBy: req.userId,
      };

      const whereCondition: WhereOptions = {
        dsAccessId: dsAccessId,
        version: version,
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
        recordId: dsAccessId,
        queryOptions: queryOptions,
      };

      await this.dsAccessService.updateDatasetAccess(ctx);

      logger.info(
        `DatasetAccessController#processDatasetAccessRequest :: Dataset Access Request has been processed:`,
        responseCodeToHttpStatusMapping.S_002.message,
      );

      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, {
        dsAccessId: dsAccessId,
      });

      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetAccessController#processDatasetAccessRequest :: Failed to process Dataset Access Request with error ${err.message}`,
      );

      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;

      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * This function retrieves all datasets access requests sent by user organization
   *  (Either all requests or requests by status.)
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and dataset access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getPendingDSAccessRequestsReceivedByOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        dsOwnerOrg: req.orgId,
        status: AccessRequestStatus.SUBMITTED,
      };
      const attributes = [
        'dsAccessId',
        'dsId',
        'dsName',
        'dsOwnerOrg',
        'requestorOrg',
        'status',
        'updatedTimestamp',
        'requestorComments',
        'version',
      ];
      const data = await this.dsAccessService.findAllDatasetAccessRecords(
        where,
        attributes,
        null,
        'updatedTimestamp',
        'desc',
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetAccessController#getPendingDSAccessRequestsReceivedByOrg :: Successfully returned data for all pending dataset access requests: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getPendingDSAccessRequestsReceivedByOrg :: Failed to fetch pending dataset access requests result with error: `,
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
   * This function retrieves all dataset access requests processed by user organization
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and dataset access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getDSAccessRequestsProcessedByUserOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        dsOwnerOrg: req.orgId,
        [Op.or]: [
          { status: AccessRequestStatus.APPROVED },
          { status: AccessRequestStatus.REJECTED },
          { status: AccessRequestStatus.REVOKED },
        ],
      };
      const attributes = [
        'dsAccessId',
        'dsName',
        'dsId',
        'dsOwnerOrg',
        'requestorOrg',
        'status',
        'requestorComments',
        'approverComments',
        'revocationComments',
        'version',
      ];

      const data = await this.dsAccessService.findAllDatasetAccessRecords(
        where,
        attributes,
        null,
        'updatedTimestamp',
        'desc',
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetAccessController#getDSAccessRequestsProcessedByUserOrg :: Successfully returned data for all processed dataset access requests: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetAccessController#getDSAccessRequestsProcessedByUserOrg :: Failed to fetch the processed dataset access requests result with error: `,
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
   * This function retrieves all dataset access requests made by user organization
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and dataset access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getDSAccessRequestsMadeByUserOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        requestorOrg: req.orgId,
      };
      const attributes = [
        'dsAccessId',
        'dsName',
        'dsId',
        'dsOwnerOrg',
        'requestorOrg',
        'status',
        'requestorComments',
        'approverComments',
        'revocationComments',
        'cancellationComments',
        'version',
      ];

      const data = await this.dsAccessService.findAllDatasetAccessRecords(
        where,
        attributes,
        null,
        'updatedTimestamp',
        'desc',
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetAccessController#getDSAccessRequestsMadeByUserOrg :: Successfully returned data for all dataset access requests made by user org: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetAccessController#getDSAccessRequestsMadeByUserOrg :: Failed to fetch dataset access requests made by user org result with error: `,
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
   * This function retrieves datasets access request by the record ID
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and dataset access request record in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getDSAccessRequestById = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const condition = {
        dsAccessId: req.params.id,
        [Op.and]: [
          {
            [Op.or]: [{ dsOwnerOrg: req.orgId }, { requestorOrg: req.orgId }],
          },
        ],
      };
      const data =
        await this.dsAccessService.findOneDatasetAccessRecord(condition);
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetAccessController#getDSAccessRequestsSentByUserOrg :: Successfully returned the dataset access request: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getAllDatasets :: Failed to fetch the dataset access request result with error: `,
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
   * This function retrieves the latest datasets access request for a given dataset based on the requestorOrg.
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and dataset access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getLatestDSAccessRequestByRequestor = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const condition = {
        [Op.and]: [{ dsId: req.params.id }, { requestorOrg: req.orgId }],
      };
      const attributes = ['dsAccessId', 'status'];
      const data = await this.dsAccessService.findOneDatasetAccessRecord(
        condition,
        attributes,
        null,
        'updatedTimestamp',
        'desc',
        1,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `DatasetAccessController#getLatestDSAccessRequestByRequestor :: Successfully returned latest dataset access request for the given dataset: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetAccessController#getLatestDSAccessRequestByRequestor :: Failed tolatest dataset access request for the given dataset result with error: `,
        responseCodeToHttpStatusMapping.E_DB_001.message,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.E_DB_001,
        [],
      );
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and cancel Dataset Access Request
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public cancelDatasetAccessRequest = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const dsAccessId = req.params.id;
    const comments = req.body.comments;
    const version = req.body.version;
    logger.debug(
      `DatasetAccessController#cancelDatasetAccessRequest :: Dataset Access Request cancel started for record :${dsAccessId} `,
    );

    try {
      const dataToUpdate: IDatasetAccessUpdate = {
        status: req.body.status,
        version: Number(version) + 1,
        cancellationComments: comments,
        updatedBy: req.userId,
      };

      const whereCondition: WhereOptions = {
        dsAccessId: dsAccessId,
        version: version,
        requestorOrg: req.orgId,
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
        recordId: dsAccessId,
        queryOptions: queryOptions,
      };
      await this.dsAccessService.updateDatasetAccess(ctx);
      logger.info(
        `DatasetAccessController#cancelDatasetAccessRequest :: Dataset Access Request has been cancelled:`,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, {
        dsAccessId: dsAccessId,
      });
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetAccessController#cancelDatasetAccessRequest :: Failed to cancel Dataset Access Request with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };
}
