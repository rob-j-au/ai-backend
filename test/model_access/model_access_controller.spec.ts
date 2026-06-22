import { ModelAccessController } from '../../src/model_access/model_access_controller';
import { ModelAccessService } from '../../src/model_access/model_access_service';
import { responseCodes, httpStatusCodes } from '../../src/constants/constants';
import { CommonUtils } from '../../src/utils/common_utils';
import { mockModelAccessRequest } from '../mock_data/mock_model_access_request';

// Mock Response and Request objects
const mockResponse = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res: any = {};
  res.send = jest.fn().mockReturnValue(res);
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const mockRequest = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const req: any = {};
  req.headers = jest.fn().mockReturnValue(req);
  req.params = jest.fn().mockReturnValue(req);
  req.query = jest.fn().mockReturnValue(req);
  req.body = jest.fn().mockReturnValue(req);
  return req;
};

// Mock CommonUtils
jest.mock('../../src/utils/common_utils');
// Mock ModelAccessService
jest.mock('../../src/model_access/model_access_service', () => {
  return {
    ModelAccessService: jest.fn().mockImplementation(() => ({
      requestModelAccess: jest.fn(),
      findAllModelAccessRecords: jest
        .fn()
        .mockResolvedValueOnce([mockModelAccessRequest]),
      findOneModelAccessRecord: jest
        .fn()
        .mockResolvedValueOnce(mockModelAccessRequest),
      updateModelAccess: jest.fn(),
    })),
  };
});

describe('ModelAccessController', () => {
  let modelAccessController: ModelAccessController;
  let modelAccessService: ModelAccessService;

  beforeEach(() => {
    modelAccessService = new ModelAccessService();
    modelAccessController = new ModelAccessController(modelAccessService);
  });

  beforeAll(() => {
    jest.resetModules();
  });

  describe('requestModelAccess', () => {
    it('should create a model access request successfully', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();

      const mockModelAccessRequest = { modelAccessId: 'MA-88888' };
      const mockResponseBody = {
        responseCode: responseCodes.S_001,
        data: { modelAccessId: mockModelAccessRequest.modelAccessId },
      };

      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockModelAccessRequest.modelAccessId);
      jest
        .spyOn(modelAccessServiceInstance, 'requestModelAccess')
        .mockResolvedValueOnce(undefined);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelAccessController.requestModelAccess(req, res);

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('MA');
      expect(CommonUtils.createResponseBody).toHaveBeenCalledWith(
        responseCodes.S_001,
        { modelAccessId: mockModelAccessRequest.modelAccessId },
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_CREATED);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error when creating model access request', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      jest
        .spyOn(modelAccessServiceInstance, 'requestModelAccess')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelAccessController.requestModelAccess(req, res);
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

  describe('PendingModelAccessRequestsReceivedByOrg', () => {
    it('should fetch pending model access requests received by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: [mockModelAccessRequest],
      };
      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockModelAccessRequest.modelAccessId);
      jest
        .spyOn(modelAccessServiceInstance, 'findAllModelAccessRecords')
        .mockResolvedValueOnce([mockModelAccessRequest]);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelAccessController.getPendingModelAccessRequestsReceivedByOrg(
        req,
        res,
      );

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('MA');
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching pending model access records by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      jest
        .spyOn(modelAccessServiceInstance, 'findAllModelAccessRecords')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelAccessController.getPendingModelAccessRequestsReceivedByOrg(
          req,
          res,
        );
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

  describe('ModelAccessRequestsProcessedByUserOrg', () => {
    it('should fetch model access requests processed by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: [mockModelAccessRequest],
      };
      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockModelAccessRequest.modelAccessId);
      jest
        .spyOn(modelAccessServiceInstance, 'findAllModelAccessRecords')
        .mockResolvedValueOnce([mockModelAccessRequest]);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelAccessController.getModelAccessRequestsProcessedByUserOrg(
        req,
        res,
      );

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('MA');
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching processed access records sent to user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      jest
        .spyOn(modelAccessServiceInstance, 'findAllModelAccessRecords')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelAccessController.getModelAccessRequestsProcessedByUserOrg(
          req,
          res,
        );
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

  describe('ModelAccessRequestsMadeByUserOrg', () => {
    it('should fetch model access requests made by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: [mockModelAccessRequest],
      };
      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockModelAccessRequest.modelAccessId);
      jest
        .spyOn(modelAccessServiceInstance, 'findAllModelAccessRecords')
        .mockResolvedValueOnce([mockModelAccessRequest]);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelAccessController.getModelAccessRequestsMadeByUserOrg(req, res);

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('MA');
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching Model access records requested by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      jest
        .spyOn(modelAccessServiceInstance, 'findAllModelAccessRecords')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelAccessController.getModelAccessRequestsMadeByUserOrg(
          req,
          res,
        );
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

  describe('ModelAccessById', () => {
    it('should fetch model access record for a given record id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      const modelAccessId = '1';
      req.params.id = modelAccessId;
      mockModelAccessRequest.modelAccessId = modelAccessId;
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: mockModelAccessRequest,
      };

      jest
        .spyOn(modelAccessServiceInstance, 'findOneModelAccessRecord')
        .mockResolvedValueOnce(mockModelAccessRequest);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelAccessController.getModelAccessRequestById(req, res);

      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching model access record by Id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      jest
        .spyOn(modelAccessServiceInstance, 'findOneModelAccessRecord')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelAccessController.getModelAccessRequestById(req, res);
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

  describe('LatestModelAccessRequestByRequestor', () => {
    it('should fetch latest model access record for a given model id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      const modelId = '1';
      req.params.id = modelId;
      req.orgId = 'org-1';
      mockModelAccessRequest.modelAccessId = modelId;
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: mockModelAccessRequest,
      };

      jest
        .spyOn(modelAccessServiceInstance, 'findOneModelAccessRecord')
        .mockResolvedValueOnce(mockModelAccessRequest);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await modelAccessController.getLatestModelAccessRequestByRequestor(
        req,
        res,
      );

      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching latest model access record by model Id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const modelAccessServiceInstance = new ModelAccessService();
      jest
        .spyOn(modelAccessServiceInstance, 'findOneModelAccessRecord')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await modelAccessController.getLatestModelAccessRequestByRequestor(
          req,
          res,
        );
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

  describe('processModelAccessRequest', () => {
    it('should process approve model access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'MA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        modelOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'approved',
        comments: 'approved',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(modelAccessService, 'updateModelAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
      await modelAccessController.processModelAccessRequest(req, res);

      const expectedCtx = {
        payload: {
          status: req.body.status,
          version: req.body.version + 1,
          approverComments: req.body.comments,
          revocationComments: undefined,
          updatedBy: req.userId,
        },
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: {
          where: {
            modelAccessId: req.params.id,
            version: req.body.version,
            modelOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(modelAccessService.updateModelAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
    });

    it('should handle error while processing a model access request', async () => {
      const req = mockRequest();
      req.params.id = 'MA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        modelOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'approved',
        comments: 'approved',
        version: 1,
      };
      const res = mockResponse();
      const expectedError = new Error('Internal Server Error');
      jest
        .spyOn(modelAccessService, 'updateModelAccess')
        .mockImplementation(() => {
          throw expectedError;
        });
      try {
        await modelAccessController.processModelAccessRequest(req, res);
      } catch (error) {
        expect(error).toBe(expectedError);
        expect(res.status).toHaveBeenCalledWith(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_SRVR_001,
          data: [],
        });
      }
    });

    it('should process reject model access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'MA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        modelOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'rejected',
        comments: 'rejected',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(modelAccessService, 'updateModelAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
      await modelAccessController.processModelAccessRequest(req, res);

      const expectedCtx = {
        payload: {
          status: req.body.status,
          version: req.body.version + 1,
          approverComments: req.body.comments,
          revocationComments: undefined,
          updatedBy: req.userId,
        },
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: {
          where: {
            modelAccessId: req.params.id,
            version: req.body.version,
            modelOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(modelAccessService.updateModelAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
    });

    it('should process revoke model access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'MA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        modelOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'revoked',
        comments: 'revoked',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(modelAccessService, 'updateModelAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
      await modelAccessController.processModelAccessRequest(req, res);

      const expectedCtx = {
        payload: {
          status: req.body.status,
          version: req.body.version + 1,
          approverComments: undefined,
          revocationComments: req.body.comments,
          updatedBy: req.userId,
        },
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: {
          where: {
            modelAccessId: req.params.id,
            version: req.body.version,
            modelOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(modelAccessService.updateModelAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
    });
  });

  describe('cancelModelAccessRequest', () => {
    it('should cancel(approve/reject/revoke) model access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'MA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        requestorOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'cancelled',
        comments: 'cancelled',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(modelAccessService, 'updateModelAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
      await modelAccessController.cancelModelAccessRequest(req, res);

      const expectedCtx = {
        payload: {
          status: req.body.status,
          version: req.body.version + 1,
          cancellationComments: req.body.comments,
          updatedBy: req.userId,
        },
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: {
          where: {
            modelAccessId: req.params.id,
            version: req.body.version,
            requestorOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(modelAccessService.updateModelAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { modelAccessId: req.params.id },
      });
    });

    it('should handle error while cancelling a model access request', async () => {
      const req = mockRequest();
      req.params.id = 'MA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        requestorOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'cancelled',
        comments: 'cancelled',
        version: 1,
      };
      const res = mockResponse();
      const expectedError = new Error('Internal Server Error');
      jest
        .spyOn(modelAccessService, 'updateModelAccess')
        .mockImplementation(() => {
          throw expectedError;
        });
      try {
        await modelAccessController.cancelModelAccessRequest(req, res);
      } catch (error) {
        expect(error).toBe(expectedError);
        expect(res.status).toHaveBeenCalledWith(
          httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
        );
        expect(res.send).toHaveBeenCalledWith({
          responseCode: responseCodes.E_SRVR_001,
          data: [],
        });
      }
    });
  });
});
