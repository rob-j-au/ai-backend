import { Request, Response } from 'express';
import { IModelAccess, IModelAccessUpdate } from './imodel_access';
import { ModelAccessService } from './model_access_service';
import { CommonUtils } from '../utils/common_utils';
import {
  responseCodes,
  httpStatusCodes,
  responseCodeToHttpStatusMapping,
  EntityPrefixes,
  AccessRequestStatus,
} from '../constants/constants';
import { CustomError } from '../errors/custom_error';

import * as log4js from 'log4js';
import { IRequestContext } from '../codeflow/request_context';
import { Op, WhereOptions } from 'sequelize';
import { UpdateOptions } from 'sequelize/types';
const logger = log4js.getLogger('BRAVE.AI');

/**
 * Controller for manage all AI Model Access operations.
 */
export class ModelAccessController {
  private modelAccessService: ModelAccessService;
  constructor(modelAccessService: ModelAccessService) {
    this.modelAccessService = modelAccessService;
  }

  /**
   * Controller function to validate req and create AI Model Access Request
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public requestModelAccess = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const modelAccess: IModelAccess = req.body;
    modelAccess.modelAccessId = CommonUtils.getUniqueId(
      EntityPrefixes.MODEL_ACCESS,
    );
    modelAccess.requestorId = req.userId;
    modelAccess.updatedBy = req.userId;
    modelAccess.requestorOrg = req.orgId;

    try {
      const ctx: IRequestContext = {
        recordId: modelAccess.modelAccessId,
        payload: modelAccess,
        orgId: req.orgId,
        isEncryptionRequired: false,
      };
      await this.modelAccessService.requestModelAccess(ctx);

      logger.info(
        `ModelAccessController#requestModelAccess :: datasetAccessRequest record has been inserted: `,
        responseCodeToHttpStatusMapping.S_001.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_001, {
        modelAccessId: modelAccess.modelAccessId,
      });
      res.status(httpStatusCodes.HTTP_CREATED).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#requestModelAccess :: Failed to create a modelAccessRequest with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and process AI Model Access Request(Approve/Reject/Revoke)
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public processModelAccessRequest = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const modelAccessId = req.params.id;
    const status = req.body.status;
    const comments = req.body.comments;
    const version = req.body.version;

    logger.debug(
      `ModelAccessController#processModelAccessRequest :: Model Access Request processing started for record :${modelAccessId} `,
    );
    try {
      const dataToUpdate: IModelAccessUpdate = {
        status: status,
        version: Number(version) + 1,
        approverComments:
          status === AccessRequestStatus.APPROVED ||
          status === AccessRequestStatus.REJECTED
            ? comments
            : undefined,
        revocationComments:
          status === AccessRequestStatus.REVOKED ? comments : undefined,
        updatedBy: req.userId,
      };

      const whereCondition: WhereOptions = {
        modelAccessId: modelAccessId,
        version: version,
        modelOwnerOrg: req.orgId,
      };
      const queryOptions: UpdateOptions = {
        where: whereCondition,
        returning: true,
      };

      const ctx: IRequestContext = {
        payload: dataToUpdate,
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: modelAccessId,
        queryOptions: queryOptions,
      };
      await this.modelAccessService.updateModelAccess(ctx);
      logger.info(
        `ModelAccessController#processModelAccessRequest :: Model Access Request has been processed:`,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, {
        modelAccessId: modelAccessId,
      });
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#processModelAccessRequest :: Failed to process Dataset Access Request with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * This function retrieves all model access requests sent by user organization
   *  (Either all requests or requests by status.)
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and model access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getPendingModelAccessRequestsReceivedByOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        modelOwnerOrg: req.orgId,
        status: AccessRequestStatus.SUBMITTED,
      };
      const attributes = [
        'modelAccessId',
        'modelName',
        'modelId',
        'modelOwnerOrg',
        'requestorOrg',
        'updatedTimestamp',
        'requestorComments',
        'version',
      ];
      const data = await this.modelAccessService.findAllModelAccessRecords(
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
        `ModelAccessController#getPendingModelAccessRequestsReceivedByOrg :: Successfully returned data for all pending model access requests: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `DatasetController#getPendingModelAccessRequestsReceivedByOrg :: Failed to fetch pending model access requests result with error: `,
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
   * This function retrieves all model access requests processed by user organization
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and model access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getModelAccessRequestsProcessedByUserOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        modelOwnerOrg: req.orgId,
        [Op.or]: [
          { status: AccessRequestStatus.APPROVED },
          { status: AccessRequestStatus.REJECTED },
          { status: AccessRequestStatus.REVOKED },
        ],
      };
      const attributes = [
        'modelAccessId',
        'modelName',
        'modelId',
        'modelOwnerOrg',
        'requestorOrg',
        'status',
        'requestorComments',
        'approverComments',
        'revocationComments',
        'version',
      ];

      const data = await this.modelAccessService.findAllModelAccessRecords(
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
        `ModelAccessController#getModelAccessRequestsProcessedByUserOrg :: Successfully returned data for all processed model access requests: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#getModelAccessRequestsProcessedByUserOrg :: Failed to fetch the processed model access requests result with error: `,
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
   * This function retrieves all model access requests made by user organization
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and model access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getModelAccessRequestsMadeByUserOrg = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where = {
        requestorOrg: req.orgId,
      };
      const attributes = [
        'modelAccessId',
        'modelName',
        'modelId',
        'modelOwnerOrg',
        'requestorOrg',
        'status',
        'requestorComments',
        'approverComments',
        'revocationComments',
        'cancellationComments',
        'version',
      ];

      const data = await this.modelAccessService.findAllModelAccessRecords(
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
        `ModelAccessController#getModelAccessRequestsMadeByUserOrg :: Successfully returned data for all model access requests made by user org: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#getModelAccessRequestsMadeByUserOrg :: Failed to fetch model access requests made by user org result with error: `,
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
   * This function retrieves model access request by the record ID
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and model access request record in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getModelAccessRequestById = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const condition = {
        modelAccessId: req.params.id,
        [Op.and]: [
          {
            [Op.or]: [
              { modelOwnerOrg: req.orgId },
              { requestorOrg: req.orgId },
            ],
          },
        ],
      };
      const data =
        await this.modelAccessService.findOneModelAccessRecord(condition);
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `ModelAccessController#getModelAccessRequestsSentByUserOrg :: Successfully returned the model access request: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#getModelAccessRequestsSentByUserOrg :: Failed to fetch the model access request result with error: `,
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
   * This function retrieves the latest model access request for a given dataset based on the requestorOrg.
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code and model access requests in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public getLatestModelAccessRequestByRequestor = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const condition = {
        [Op.and]: [{ modelId: req.params.id }, { requestorOrg: req.orgId }],
      };
      const attributes = ['modelAccessId', 'status'];
      const data = await this.modelAccessService.findOneModelAccessRecord(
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
        `ModelAccessController#getLatestModelAccessRequestByRequestor :: Successfully returned latest model access request for the given dataset: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#getLatestModelAccessRequestByRequestor :: Failed to get latest model access request for the given dataset result with error: `,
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
   * Controller function to validate req and cancel Model Access Request
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   * Output
   * @returns {object} Response with status code in casper response object.
   * @returns {object} If Error Response with error status code with error message
   */
  public cancelModelAccessRequest = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const modelAccessId = req.params.id;
    const comments = req.body.comments;
    const version = req.body.version;
    logger.debug(
      `ModelAccessController#cancelModelAccessRequest :: Model Access Request cancel started for record :${modelAccessId} `,
    );

    try {
      const dataToUpdate: IModelAccessUpdate = {
        status: req.body.status,
        version: Number(version) + 1,
        cancellationComments: comments,
        updatedBy: req.userId,
      };

      const whereCondition: WhereOptions = {
        modelAccessId: modelAccessId,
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
        recordId: modelAccessId,
        queryOptions: queryOptions,
      };
      await this.modelAccessService.updateModelAccess(ctx);
      logger.info(
        `ModelAccessController#cancelModelAccessRequest :: Model Access Request has been cancelled:`,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, {
        modelAccessId: modelAccessId,
      });
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelAccessController#cancelModelAccessRequest :: Failed to cancel Model Access Request with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };
}
