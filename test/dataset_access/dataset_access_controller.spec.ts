import { DatasetAccessController } from '../../src/dataset_access/dataset_access_controller';
import { DatasetAccessService } from '../../src/dataset_access/dataset_access_service';
import { responseCodes, httpStatusCodes } from '../../src/constants/constants';
import { CommonUtils } from '../../src/utils/common_utils';
import { mockDatasetAccessRequest } from '../mock_data/mock_dataset_access_request';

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
// Mock DataSetAccessService
jest.mock('../../src/dataset_access/dataset_access_service', () => {
  return {
    DatasetAccessService: jest.fn().mockImplementation(() => ({
      requestDatasetAccess: jest.fn(),
      findAllDatasetAccessRecords: jest
        .fn()
        .mockResolvedValueOnce([mockDatasetAccessRequest]),
      findOneDatasetAccessRecord: jest
        .fn()
        .mockResolvedValueOnce(mockDatasetAccessRequest),
      updateDatasetAccess: jest.fn(),
    })),
  };
});

describe('DatasetAccessController', () => {
  let datasetAccessController: DatasetAccessController;
  let dsAccessService: DatasetAccessService;

  beforeEach(() => {
    dsAccessService = new DatasetAccessService();
    datasetAccessController = new DatasetAccessController(dsAccessService);
  });

  beforeAll(() => {
    jest.resetModules();
  });

  describe('requestDatasetAccess', () => {
    it('should create a dataset access request successfully', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();

      const mockDatasetAccessRequest = { dsAccessId: 'DSA-88888' };
      const mockResponseBody = {
        responseCode: responseCodes.S_001,
        data: { dsAccessId: mockDatasetAccessRequest.dsAccessId },
      };

      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockDatasetAccessRequest.dsAccessId);
      jest
        .spyOn(datasetAccessServiceInstance, 'requestDatasetAccess')
        .mockResolvedValueOnce(undefined);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetAccessController.requestDatasetAccess(req, res);

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('DSA');
      expect(CommonUtils.createResponseBody).toHaveBeenCalledWith(
        responseCodes.S_001,
        { dsAccessId: mockDatasetAccessRequest.dsAccessId },
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_CREATED);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error when creating dataset access request', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      jest
        .spyOn(datasetAccessServiceInstance, 'requestDatasetAccess')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetAccessController.requestDatasetAccess(req, res);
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

  describe('PendingDSAccessRequestsReceivedByOrg', () => {
    it('should fetch pending dataset access requests received by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: [mockDatasetAccessRequest],
      };
      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockDatasetAccessRequest.dsAccessId);
      jest
        .spyOn(datasetAccessServiceInstance, 'findAllDatasetAccessRecords')
        .mockResolvedValueOnce([mockDatasetAccessRequest]);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetAccessController.getPendingDSAccessRequestsReceivedByOrg(
        req,
        res,
      );

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('DSA');
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching pending dataset access records by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      jest
        .spyOn(datasetAccessServiceInstance, 'findAllDatasetAccessRecords')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetAccessController.getPendingDSAccessRequestsReceivedByOrg(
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

  describe('DSAccessRequestsProcessedByUserOrg', () => {
    it('should fetch dataset access requests processed by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: [mockDatasetAccessRequest],
      };
      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockDatasetAccessRequest.dsAccessId);
      jest
        .spyOn(datasetAccessServiceInstance, 'findAllDatasetAccessRecords')
        .mockResolvedValueOnce([mockDatasetAccessRequest]);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetAccessController.getDSAccessRequestsProcessedByUserOrg(
        req,
        res,
      );

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('DSA');
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching processed access records sent to user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      jest
        .spyOn(datasetAccessServiceInstance, 'findAllDatasetAccessRecords')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetAccessController.getDSAccessRequestsProcessedByUserOrg(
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

  describe('DSAccessRequestsMadeByUserOrg', () => {
    it('should fetch dataset access requests made by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: [mockDatasetAccessRequest],
      };
      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockDatasetAccessRequest.dsAccessId);
      jest
        .spyOn(datasetAccessServiceInstance, 'findAllDatasetAccessRecords')
        .mockResolvedValueOnce([mockDatasetAccessRequest]);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetAccessController.getDSAccessRequestsMadeByUserOrg(req, res);

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('DSA');
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching Dataset access records requested by user org', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      jest
        .spyOn(datasetAccessServiceInstance, 'findAllDatasetAccessRecords')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetAccessController.getDSAccessRequestsMadeByUserOrg(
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

  describe('DatasetAccessById', () => {
    it('should fetch dataset access record for a given record id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      const datasetAccessId = '1';
      req.params.id = datasetAccessId;
      mockDatasetAccessRequest.dsAccessId = datasetAccessId;
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: mockDatasetAccessRequest,
      };

      jest
        .spyOn(datasetAccessServiceInstance, 'findOneDatasetAccessRecord')
        .mockResolvedValueOnce(mockDatasetAccessRequest);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetAccessController.getDSAccessRequestById(req, res);

      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching dataset access record by Id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      jest
        .spyOn(datasetAccessServiceInstance, 'findOneDatasetAccessRecord')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetAccessController.getDSAccessRequestById(req, res);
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

  describe('LatestDSAccessRequestByRequestor', () => {
    it('should fetch latest dataset access record for a given dataset id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      const datasetId = '1';
      req.params.id = datasetId;
      req.orgId = 'org-1';
      mockDatasetAccessRequest.dsAccessId = datasetId;
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: mockDatasetAccessRequest,
      };

      jest
        .spyOn(datasetAccessServiceInstance, 'findOneDatasetAccessRecord')
        .mockResolvedValueOnce(mockDatasetAccessRequest);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetAccessController.getLatestDSAccessRequestByRequestor(
        req,
        res,
      );

      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching latest dataset access record by dataset Id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetAccessServiceInstance = new DatasetAccessService();
      jest
        .spyOn(datasetAccessServiceInstance, 'findOneDatasetAccessRecord')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetAccessController.getLatestDSAccessRequestByRequestor(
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

  describe('processDatasetAccessRequest', () => {
    it('should process approve dataset access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'DSA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        dsOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'approved',
        comments: 'approved',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(dsAccessService, 'updateDatasetAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
      await datasetAccessController.processDatasetAccessRequest(req, res);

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
            dsAccessId: req.params.id,
            version: req.body.version,
            dsOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(dsAccessService.updateDatasetAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
    });

    it('should handle error while processing a dataset access request', async () => {
      const req = mockRequest();
      req.params.id = 'DSA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        dsOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'approved',
        comments: 'approved',
        version: 1,
      };
      const res = mockResponse();
      const expectedError = new Error('Internal Server Error');
      jest
        .spyOn(dsAccessService, 'updateDatasetAccess')
        .mockImplementation(() => {
          throw expectedError;
        });
      try {
        await datasetAccessController.processDatasetAccessRequest(req, res);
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

    it('should process reject dataset access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'DSA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        dsOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'rejected',
        comments: 'rejected',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(dsAccessService, 'updateDatasetAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
      await datasetAccessController.processDatasetAccessRequest(req, res);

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
            dsAccessId: req.params.id,
            version: req.body.version,
            dsOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(dsAccessService.updateDatasetAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
    });

    it('should process revoke dataset access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'DSA-12345';
      req.orgId = 'ORG-12345';
      req.userId = 'USR-12345';
      req.body = {
        dsOwnerOrg: 'ORG-12345',
        prevStatus: 'submitted',
        status: 'revoked',
        comments: 'revoked',
        version: 1,
      };
      const res = mockResponse();
      jest
        .spyOn(dsAccessService, 'updateDatasetAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
      await datasetAccessController.processDatasetAccessRequest(req, res);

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
            dsAccessId: req.params.id,
            version: req.body.version,
            dsOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(dsAccessService.updateDatasetAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
    });
  });

  describe('cancelDatasetAccessRequest', () => {
    it('should cancel(approve/reject/revoke) dataset access request successfully', async () => {
      const req = mockRequest();
      req.params.id = 'DSA-12345';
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
        .spyOn(dsAccessService, 'updateDatasetAccess')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
      await datasetAccessController.cancelDatasetAccessRequest(req, res);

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
            dsAccessId: req.params.id,
            version: req.body.version,
            requestorOrg: req.orgId,
          },
          returning: true,
        },
      };
      expect(dsAccessService.updateDatasetAccess).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { dsAccessId: req.params.id },
      });
    });

    it('should handle error while cancelling a dataset access request', async () => {
      const req = mockRequest();
      req.params.id = 'DSA-12345';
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
        .spyOn(dsAccessService, 'updateDatasetAccess')
        .mockImplementation(() => {
          throw expectedError;
        });
      try {
        await datasetAccessController.cancelDatasetAccessRequest(req, res);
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
