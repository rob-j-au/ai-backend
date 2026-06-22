import { DatasetAccessService } from '../../src/dataset_access/dataset_access_service';
import { DatasetAccess } from '../../src/dataset_access/dataset_access';
import { IDatasetAccess } from '../../src/dataset_access/idataset_access';
import { IRequestContext } from '../../src/codeflow/request_context';
import {
  mockDatasetAccessRequest,
  mockUpdateDatasetAccessRequest,
} from '../mock_data/mock_dataset_access_request';
import { BlockchainService } from '../../src/casper/blockchain_service';

//Mock the Dataset Accessclass
jest.mock('../../src/dataset_access/dataset_access');

describe('DatasetAccessService', () => {
  jest
    .spyOn(BlockchainService.prototype, 'signAndSendDeployWithRetry')
    .mockImplementation(async () => {
      return '433245146edaf5a1302a1afcfdfdd2323c92ca749fccb6f0865d73a32e3f15cb';
    });

  describe('requestDatasetAccess', () => {
    it('should create a dataset access request record in the database', async () => {
      const datasetAccessService = new DatasetAccessService();
      const mockContext: IRequestContext = {
        payload: mockDatasetAccessRequest,
        isEncryptionRequired: false,
        orgId: 'USR1-67890',
      };
      (DatasetAccess.create as jest.Mock).mockResolvedValueOnce(
        mockDatasetAccessRequest,
      );
      await datasetAccessService.requestDatasetAccess(mockContext);
      expect(DatasetAccess.create).toHaveBeenCalledWith(
        mockDatasetAccessRequest,
      );
    });
  });

  describe('findAllDatasetAccessRecords', () => {
    it('should return all dataset access request records from the database', async () => {
      const datasetAccessService = new DatasetAccessService();
      const mockDatasetAccessRequest_2 = mockDatasetAccessRequest;
      mockDatasetAccessRequest_2.dsAccessId = 'DSA-9999';

      const mockDatasetAccessRequests: IDatasetAccess[] = [
        mockDatasetAccessRequest,
        mockDatasetAccessRequest_2,
      ];

      (DatasetAccess.findAll as jest.Mock).mockResolvedValueOnce(
        mockDatasetAccessRequests,
      );
      const result = await datasetAccessService.findAllDatasetAccessRecords();
      expect(DatasetAccess.findAll).toHaveBeenCalled();
      expect(result).toEqual(mockDatasetAccessRequests);
    });
  });

  describe('findOneDatasetAccessRecord', () => {
    it('should return one dataset access records for given condition', async () => {
      const datasetAccessService = new DatasetAccessService();
      const condition = { dsAccessId: '1' };
      (DatasetAccess.findOne as jest.Mock).mockResolvedValueOnce(
        mockDatasetAccessRequest,
      );
      const result =
        await datasetAccessService.findOneDatasetAccessRecord(condition);
      expect(DatasetAccess.findOne).toHaveBeenCalled();
      expect(result).toEqual(mockDatasetAccessRequest);
    });
  });

  describe('updateDatasetAccess', () => {
    it('should update a dataset access request', async () => {
      const datasetAccessService = new DatasetAccessService();
      const mockContext: IRequestContext = {
        payload: mockUpdateDatasetAccessRequest,
        orgId: 'ORG-1234',
        isEncryptionRequired: false,
        recordId: 'DSA-1234',
        queryOptions: {
          where: {
            dsAccessId: 'DSA-1234',
            version: 1,
            dsOwnerOrg: 'ORG-1234',
          },
          returning: true,
        },
      };
      (DatasetAccess.update as jest.Mock).mockResolvedValueOnce([
        1,
        [{ mockUpdateDatasetAccessRequest }],
      ]);
      await datasetAccessService.updateDatasetAccess(mockContext);
      expect(DatasetAccess.update).toHaveBeenCalledWith(
        mockUpdateDatasetAccessRequest,
        mockContext.queryOptions,
      );
    });

    it('should throw error if dataset access update operation fails', async () => {
      const datasetAccessService = new DatasetAccessService();
      const mockContext: IRequestContext = {
        payload: mockUpdateDatasetAccessRequest,
        orgId: 'ORG-1234',
        isEncryptionRequired: false,
        recordId: 'DSA-1234',
        queryOptions: {
          where: {
            dsAccessId: 'DSA-1234',
            version: 1,
            dsOwnerOrg: 'ORG-1234',
          },
          returning: true,
        },
      };

      const expectedError = new Error('Internal Server Error');
      jest.spyOn(DatasetAccess, 'update').mockImplementation(() => {
        throw expectedError;
      });

      try {
        await datasetAccessService.updateDatasetAccess(mockContext);
      } catch (err) {
        expect(DatasetAccess.update).toHaveBeenCalledWith(
          mockUpdateDatasetAccessRequest,
          mockContext.queryOptions,
        );
        expect(err.message).toBe('Internal Server Error');
      }
    });
  });
});
