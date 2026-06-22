import { Request, Response } from 'express';
import { IModel, IModelUpdate } from './imodel';
import { ModelService } from './model_service';
import { CommonUtils } from '../utils/common_utils';
import * as log4js from 'log4js';
import { CustomError } from '../errors/custom_error';
import {
  responseCodes,
  httpStatusCodes,
  responseCodeToHttpStatusMapping,
  EntityVisibility,
  EntityStatus,
} from '../constants/constants';
import { IRequestContext } from '../codeflow/request_context';
import { Op, UpdateOptions, WhereOptions } from 'sequelize';

const logger = log4js.getLogger('BRAVE.AI');

export class ModelController {
  private ModelService: ModelService;
  constructor(ModelService: ModelService) {
    this.ModelService = ModelService;
  }

  /**
   * Controller function to validate req and create AI Model. In case of success,
   * Response with status code (201) and created Model ID in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public createModel = async (req: Request, res: Response): Promise<void> => {
    const Model: IModel = req.body;
    Model.modelId = CommonUtils.getUniqueId('M');
    Model.createdBy = req.userId as string;
    Model.updatedBy = req.userId as string;
    Model.modelOwnerOrg = req.orgId as string;

    try {
      const ctx: IRequestContext = {
        recordId: Model.modelId,
        payload: Model,
        orgId: req.orgId,
        isEncryptionRequired:
          Model.modelVisibility === EntityVisibility.PRIVATE ? true : false,
      };

      await this.ModelService.createModel(ctx);
      logger.info(
        `ModelController#createModel :: AI Model record has been inserted: `,
        responseCodeToHttpStatusMapping.S_001.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_001, {
        modelId: Model.modelId,
      });
      res.status(httpStatusCodes.HTTP_CREATED).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelController#createModel :: Failed to create a model with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and get all the external AI models that the user has permission to view. In case of success,
   * Response with status code (200) and AI Models in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getAllExternalModels = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const where: WhereOptions = {
        modelOwnerOrg: {
          [Op.ne]: req.orgId,
        },
        status: EntityStatus.PUBLISHED,
        modelVisibility: EntityVisibility.PROTECTED,
      };

      const data = await this.ModelService.findAllModels(where);
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `ModelController#getAllExternalModels :: Successfully returned data for all external ai models: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelController#getAllExternalModels :: Failed to fetch AI model result with error: `,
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
   * Controller function to validate req and get Models of user org. In case of success,
   * Response with status code (200) and models in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getMyModels = async (req: Request, res: Response): Promise<void> => {
    try {
      const where = {
        modelOwnerOrg: req.orgId,
        status: {
          [Op.not]: [EntityStatus.ARCHIVED, EntityStatus.DELETED],
        },
      };
      const data = await this.ModelService.findAllModels(where);
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.S_002,
        data,
      );
      logger.info(
        `ModelController#getAllModelsByOrg :: Successfully returned data for all models: `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelController#getAllModelsByOrg :: Failed to fetch model list with error ${err.message}`,
      );
      const responseObj = CommonUtils.createResponseBody(
        responseCodes.E_DB_001,
        [],
      );
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };

  /**
   * Controller function to validate req and get AI Models by Model ID. In case of success,
   * Response with status code (200) and AI Model in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public getModelById = async (req: Request, res: Response): Promise<void> => {
    try {
      const condition: WhereOptions = {
        modelId: req.params.id,
        [Op.or]: [
          {
            modelOwnerOrg: req.orgId,
          },
          {
            modelVisibility: EntityVisibility.PROTECTED,
            status: EntityStatus.PUBLISHED,
          },
        ],
      };
      const Model = await this.ModelService.findModelById(condition);

      if (!Model) {
        logger.info(
          `ModelController#getModelById :: AI Model details not found for modelId :${req.params.id} `,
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
        `ModelController#getModelById :: Successfully returned data for modelId :${req.params.id} `,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, [
        Model,
      ]);
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelController#getModelById :: Failed to fetch AI Model result with error: `,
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
   * Controller function to validate req and update AI Model. In case of success,
   * Response with status code (200) and updated Model ID in casper response object. In case of failure, Response with error status code with error message
   * Input Parameter
   * @param {Request}  req   - Validate the request object for required properties
   * @param {Response} res   - Callback
   */
  public updateModel = async (req: Request, res: Response): Promise<void> => {
    const Model = req.body;
    try {
      const dataToUpdate: IModelUpdate = {
        ...Model,
        version: Number(Model.version) + 1,
      };
      const whereCondition: WhereOptions = {
        modelId: req.params.id,
        version: Model.version,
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
        recordId: req.params.id,
        queryOptions: queryOptions,
      };
      logger.info(
        `ModelController#updateModel :: AI Model update started for record :${req.params.id} `,
      );

      await this.ModelService.updateModel(ctx);
      logger.info(
        `ModelController#updateModel :: AI Model record has been updated:`,
        responseCodeToHttpStatusMapping.S_002.message,
      );
      const responseObj = CommonUtils.createResponseBody(responseCodes.S_002, {
        modelId: req.params.id,
      });
      res.status(httpStatusCodes.HTTP_OK).send(responseObj);
    } catch (err) {
      logger.error(
        `ModelController#updateModel :: Failed to update AI Model with error ${err.message}`,
      );
      let errCode = responseCodes.E_SRVR_001;
      if (err instanceof CustomError) errCode = err.responseCode;
      const responseObj = CommonUtils.createResponseBody(errCode, []);
      res.status(httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR).send(responseObj);
    }
  };
}
