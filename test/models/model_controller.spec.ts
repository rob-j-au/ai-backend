import { ModelController } from '../../src/models/model_controller';
import { ModelService } from '../../src/models/model_service';
import { responseCodes, httpStatusCodes } from '../../src/constants/constants';
import { CommonUtils } from '../../src/utils/common_utils';
import { mockModel, mockExternalModel } from '../mock_data/mock_models';
import { Response } from 'express';
import { Op } from 'sequelize';

// Mock Response and Request objects
const mockResponse = () => {
  const res: Response = {} as Response;
  res.send = jest.fn().mockReturnValue(res);
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockRequest = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const req: any = {};
  req.headers = jest.fn().mockReturnValue(req);
  req.params = jest.fn().mockReturnValue(req);
  req.query = jest.fn().mockReturnValue(req);
  req.body = jest.fn().mockReturnValue(req);
  return req;
};

jest.mock('../../src/utils/common_utils');

jest.mock('../../src/models/model_service', () => {
  return {
    ModelService: jest.fn().mockImplementation(() => ({
      createModel: jest.fn(),
      findAllModels: jest.fn().mockResolvedValueOnce([mockModel]),
      findModelById: jest.fn().mockResolvedValueOnce(mockModel),
      updateModel: jest.fn(),
    })),
  };
});

describe('ModelController', () => {
  let modelController: ModelController;
  let modelServiceInstance: ModelService;
  beforeEach(() => {
    modelServiceInstance = new ModelService();
    modelController = new ModelController(modelServiceInstance);
  });

  beforeAll(() => {
    jest.resetModules();
  });

  describe('createModel', () => {
    it('should register a AI Model successfully', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelServiceInstance = new ModelService();

      const mockModel = { modelId: 'M-1229430390' };
      const mockResponseBody = {
        responseCode: responseCodes.S_001,
        data: { modelId: mockModel.modelId },
      };

      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockModel.modelId);
      jest
        .spyOn(modelServiceInstance, 'createModel')
        .mockResolvedValueOnce(undefined);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelController.createModel(req, res);

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('M');
      expect(CommonUtils.createResponseBody).toHaveBeenCalledWith(
        responseCodes.S_001,
        { modelId: mockModel.modelId },
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_CREATED);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error when creating AI Model', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelServiceInstance = new ModelService();
      jest
        .spyOn(modelServiceInstance, 'createModel')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelController.createModel(req, res);
      } catch (error) {
        expect(error.statusCode).toBe(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_DB_001,
          data: [],
        });
      }
    });
  });

  describe('getModelById', () => {
    it('should get AI model by ID successfully', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelServiceInstance = new ModelService();
      const modelId = '1';
      req.params.id = modelId;
      mockModel.modelId = modelId;
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: mockModel,
      };

      jest
        .spyOn(modelServiceInstance, 'findModelById')
        .mockResolvedValueOnce(mockModel);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelController.getModelById(req, res);

      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching model by Id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelServiceInstance = new ModelService();
      jest
        .spyOn(modelServiceInstance, 'findModelById')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelController.getModelById(req, res);
      } catch (error) {
        expect(error.statusCode).toBe(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_DB_001,
          data: [],
        });
      }
    });
  });

  describe('getAllExternalModels', () => {
    it('should get all external ai Models successfully', async () => {
      const req = mockRequest();
      req.orgId = 'ORG-99999';
      const res = mockResponse();

      jest
        .spyOn(modelServiceInstance, 'findAllModels')
        .mockResolvedValueOnce([mockExternalModel]);
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: [mockExternalModel],
      });
      await modelController.getAllExternalModels(req, res);
      expect(modelServiceInstance.findAllModels).toHaveBeenCalledWith({
        modelOwnerOrg: { [Op.ne]: req.orgId },
        status: 'published',
        modelVisibility: 'protected',
      });
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: [mockExternalModel],
      });
    });

    it('should handle error while fetching external model', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelServiceInstance = new ModelService();
      jest
        .spyOn(modelServiceInstance, 'findAllModels')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelController.getAllExternalModels(req, res);
      } catch (error) {
        expect(error.statusCode).toBe(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_DB_001,
          data: [],
        });
      }
    });
  });

  describe('getAllModelsByOrg', () => {
    it('should retrieve all models belonging to the specified organization', async () => {
      const req = mockRequest();
      req.orgId = 'ORG-12345';
      const res = mockResponse();

      jest
        .spyOn(modelServiceInstance, 'findAllModels')
        .mockResolvedValueOnce([mockExternalModel]);
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: [mockExternalModel],
      });
      await modelController.getMyModels(req, res);
      expect(modelServiceInstance.findAllModels).toHaveBeenCalledWith({
        modelOwnerOrg: req.orgId,
        status: {
          [Op.not]: ['archived', 'deleted'],
        },
      });
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: [mockExternalModel],
      });
    });

    it('should handle error while fetching models for specified organisation', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelServiceInstance = new ModelService();
      jest
        .spyOn(modelServiceInstance, 'findAllModels')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelController.getMyModels(req, res);
      } catch (error) {
        expect(error.statusCode).toBe(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_DB_001,
          data: [],
        });
      }
    });
  });

  describe('updateModel function', () => {
    it('should update a model successfully', async () => {
      const req = mockRequest();
      req.params.id = 'M-1223';
      req.orgId = 'ORG-12345';
      req.body = {
        modelId: '2',
        version: 1,
        modelName: 'Meta/llama',
      };
      const res = mockResponse();
      jest.spyOn(modelServiceInstance, 'updateModel').mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { modelId: req.params.id },
      });
      await modelController.updateModel(req, res);
      const expectedCtx = {
        payload: {
          ...req.body,
          version: req.body.version + 1,
        },
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: {
          where: {
            modelId: req.params.id,
            version: req.body.version,
            modelOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };

      expect(modelServiceInstance.updateModel).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { modelId: req.params.id },
      });
    });

    it('should handle error while updating a model', async () => {
      const req = mockRequest();
      req.params.id = '2';
      req.orgId = 'ORG-12345';
      req.body = {
        modelId: '2',
        version: 1,
        modelName: 'meta/llama',
      };
      const res = mockResponse();
      const expectedError = new Error('Internal Server Error');
      jest.spyOn(modelServiceInstance, 'updateModel').mockImplementation(() => {
        throw expectedError;
      });
      try {
        await modelController.updateModel(req, res);
      } catch (error) {
        expect(error).toBe(expectedError);
        expect(res.status).toHaveBeenCalledWith(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_DB_001,
          data: [],
        });
      }
    });
  });
});
