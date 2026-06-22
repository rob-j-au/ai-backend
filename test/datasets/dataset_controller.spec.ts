import { DatasetController } from '../../src/datasets/dataset_controller';
import { DatasetService } from '../../src/datasets/dataset_service';
import {
  responseCodes,
  httpStatusCodes,
  DeployStates,
} from '../../src/constants/constants';
import { CommonUtils } from '../../src/utils/common_utils';
import { mockDataset, mockExternalDataset } from '../mock_data/mock_datasets';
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

// Mock CommonUtils
jest.mock('../../src/utils/common_utils');
// Mock DataSetService
jest.mock('../../src/datasets/dataset_service', () => {
  return {
    DatasetService: jest.fn().mockImplementation(() => ({
      createDataset: jest.fn(),
      findAllDatasets: jest.fn().mockResolvedValueOnce([mockDataset]),
      findDatasetById: jest.fn().mockResolvedValueOnce([mockDataset]),
      updateDataset: jest.fn(),
    })),
  };
});

describe('DatasetController', () => {
  let datasetController: DatasetController;
  let datasetServiceInstance: DatasetService;
  beforeEach(() => {
    datasetServiceInstance = new DatasetService();
    datasetController = new DatasetController(datasetServiceInstance);
  });

  beforeAll(() => {
    jest.resetModules();
  });

  describe('createDataset', () => {
    it('should create a dataset successfully', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetServiceInstance = new DatasetService();

      const mockDataset = { dsId: 'DS-1229430390' };
      const mockResponseBody = {
        responseCode: responseCodes.S_001,
        data: { dsId: mockDataset.dsId },
      };

      jest
        .spyOn(CommonUtils, 'getUniqueId')
        .mockReturnValueOnce(mockDataset.dsId);
      jest
        .spyOn(datasetServiceInstance, 'createDataset')
        .mockResolvedValueOnce(undefined);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetController.createDataset(req, res);

      expect(CommonUtils.getUniqueId).toHaveBeenCalledWith('DS');
      expect(CommonUtils.createResponseBody).toHaveBeenCalledWith(
        responseCodes.S_001,
        { dsId: mockDataset.dsId },
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_CREATED);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error when creating dataset', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetServiceInstance = new DatasetService();
      jest
        .spyOn(datasetServiceInstance, 'createDataset')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetController.createDataset(req, res);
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

  describe('getDatasetById', () => {
    it('should get dataset by ID successfully', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetServiceInstance = new DatasetService();
      const datasetId = '1';
      req.params.id = datasetId;
      mockDataset.dsId = datasetId;
      const mockResponseBody = {
        responseCode: responseCodes.S_002,
        data: mockDataset,
      };

      jest
        .spyOn(datasetServiceInstance, 'findDatasetById')
        .mockResolvedValueOnce(mockDataset);
      jest
        .spyOn(CommonUtils, 'createResponseBody')
        .mockReturnValueOnce(mockResponseBody);

      await datasetController.getDatasetById(req, res);

      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith(mockResponseBody);
    });

    it('should handle error while fetching dataset by Id', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetServiceInstance = new DatasetService();
      jest
        .spyOn(datasetServiceInstance, 'findDatasetById')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetController.getDatasetById(req, res);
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

  describe('getAllExternalDatasets', () => {
    it('should get all external datasets successfully', async () => {
      const req = mockRequest();
      req.orgId = 'ORG-99999';
      const res = mockResponse();

      jest
        .spyOn(datasetServiceInstance, 'findAllDatasets')
        .mockResolvedValueOnce([mockExternalDataset]);
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: [mockExternalDataset],
      });
      await datasetController.getAllExternalDatasets(req, res);
      expect(datasetServiceInstance.findAllDatasets).toHaveBeenCalledWith({
        dsOwnerOrg: { [Op.ne]: req.orgId },
        status: 'published',
        dsVisibility: 'protected',
      });
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: [mockExternalDataset],
      });
    });

    it('should handle error while fetching external dataset', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetServiceInstance = new DatasetService();
      jest
        .spyOn(datasetServiceInstance, 'findAllDatasets')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetController.getAllExternalDatasets(req, res);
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

  describe('getAllDatasetsByOrg', () => {
    it('should retrieve all datasets belonging to the specified organization', async () => {
      const req = mockRequest();
      req.orgId = 'ORG-12345';
      const res = mockResponse();

      jest
        .spyOn(datasetServiceInstance, 'findAllDatasets')
        .mockResolvedValueOnce([mockExternalDataset]);
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: [mockExternalDataset],
      });
      await datasetController.getAllDatasetsByOrg(req, res);
      expect(datasetServiceInstance.findAllDatasets).toHaveBeenCalledWith({
        dsOwnerOrg: req.orgId,
        status: {
          [Op.not]: ['archived', 'deleted'],
        },
      });
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: [mockExternalDataset],
      });
    });

    it('should handle error while fetching datasets for specified organisation', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const datasetServiceInstance = new DatasetService();
      jest
        .spyOn(datasetServiceInstance, 'findAllDatasets')
        .mockImplementation(() =>
          Promise.reject(new Error('Internal Server Error')),
        );

      try {
        await datasetController.getAllDatasetsByOrg(req, res);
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

  describe('updateDataset function', () => {
    it('should update a dataset successfully', async () => {
      const req = mockRequest();
      req.params.id = 'dataset_1';
      req.orgId = 'ORG-12345';
      req.body = {
        dsId: '2',
        version: 1,
        dsName: 'BloomBerg data',
      };
      const res = mockResponse();
      jest
        .spyOn(datasetServiceInstance, 'updateDataset')
        .mockResolvedValueOnce();
      jest.spyOn(CommonUtils, 'createResponseBody').mockReturnValueOnce({
        responseCode: responseCodes.S_002,
        data: { dsId: req.params.id },
      });
      await datasetController.updateDataset(req, res);
      const expectedCtx = {
        payload: {
          ...req.body,
          version: req.body.version + 1,
          deployStatus: DeployStates.UNPROCESSED,
        },
        orgId: req.orgId,
        isEncryptionRequired: false,
        recordId: req.params.id,
        queryOptions: {
          where: {
            dsId: req.params.id,
            version: req.body.version,
            dsOwnerOrg: req.orgId,
          },
          returning: true,
        },
      };

      expect(datasetServiceInstance.updateDataset).toHaveBeenCalledWith(
        expectedCtx,
      );
      expect(res.status).toHaveBeenCalledWith(httpStatusCodes.HTTP_OK);
      expect(res.send).toHaveBeenCalledWith({
        responseCode: responseCodes.S_002,
        data: { dsId: req.params.id },
      });
    });

    it('should handle error while updating a dataset', async () => {
      const req = mockRequest();
      req.params.id = '2';
      req.orgId = 'ORG-12345';
      req.body = {
        dsId: '2',
        version: 1,
        dsName: 'BloomBerg data',
      };
      const res = mockResponse();
      const expectedError = new Error('Internal Server Error');
      jest
        .spyOn(datasetServiceInstance, 'updateDataset')
        .mockImplementation(() => {
          throw expectedError;
        });
      try {
        await datasetController.updateDataset(req, res);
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
