import { ModelAccessService } from '../../src/model_access/model_access_service';
import { ModelAccess } from '../../src/model_access/model_access';
import { IModelAccess } from '../../src/model_access/imodel_access';
import { IRequestContext } from '../../src/codeflow/request_context';
import {
  mockModelAccessRequest,
  mockUpdateModelAccessRequest,
} from '../mock_data/mock_model_access_request';
import { BlockchainService } from '../../src/casper/blockchain_service';

//Mock the MOdel Accessclass
jest.mock('../../src/model_access/model_access');

describe('ModelAccessService', () => {
  jest
    .spyOn(BlockchainService.prototype, 'signAndSendDeployWithRetry')
    .mockImplementation(async () => {
      return '433245146edaf5a1302a1afcfdfdd2323c92ca749fccb6f0865d73a32e3f15cb';
    });

  describe('requestModelAccess', () => {
    it('should create a model access request record in the database', async () => {
      const modelAccessService = new ModelAccessService();
      const mockContext: IRequestContext = {
        payload: mockModelAccessRequest,
        isEncryptionRequired: false,
        orgId: 'USR1-67890',
      };
      (ModelAccess.create as jest.Mock).mockResolvedValueOnce(
        mockModelAccessRequest,
      );
      await modelAccessService.requestModelAccess(mockContext);
      expect(ModelAccess.create).toHaveBeenCalledWith(mockModelAccessRequest);
    });
  });

  describe('findAllDatasetAccessRecords', () => {
    it('should return all model access request records from the database', async () => {
      const modelAccessService = new ModelAccessService();
      const mockDatasetAccessRequest_2 = mockModelAccessRequest;
      mockDatasetAccessRequest_2.modelAccessId = 'MA-9999';

      const mockDatasetAccessRequests: IModelAccess[] = [
        mockModelAccessRequest,
        mockDatasetAccessRequest_2,
      ];

      (ModelAccess.findAll as jest.Mock).mockResolvedValueOnce(
        mockDatasetAccessRequests,
      );
      const result = await modelAccessService.findAllModelAccessRecords();
      expect(ModelAccess.findAll).toHaveBeenCalled();
      expect(result).toEqual(mockDatasetAccessRequests);
    });
  });

  describe('findOneDatasetAccessRecord', () => {
    it('should return one model access records for given condition', async () => {
      const modelAccessService = new ModelAccessService();
      const condition = { modelAccessId: '1' };
      (ModelAccess.findOne as jest.Mock).mockResolvedValueOnce(
        mockModelAccessRequest,
      );
      const result =
        await modelAccessService.findOneModelAccessRecord(condition);
      expect(ModelAccess.findOne).toHaveBeenCalled();
      expect(result).toEqual(mockModelAccessRequest);
    });
  });

  describe('updateModelAccess', () => {
    it('should update a model access request', async () => {
      const modelAccessService = new ModelAccessService();
      const mockContext: IRequestContext = {
        payload: mockUpdateModelAccessRequest,
        orgId: 'ORG-1234',
        isEncryptionRequired: false,
        recordId: 'MA-1234',
        queryOptions: {
          where: {
            modelAccessId: 'MA-1234',
            version: 1,
            modelOwnerOrg: 'ORG-1234',
          },
          returning: true,
        },
      };
      (ModelAccess.update as jest.Mock).mockResolvedValueOnce([
        1,
        [{ mockUpdateModelAccessRequest }],
      ]);
      await modelAccessService.updateModelAccess(mockContext);
      expect(ModelAccess.update).toHaveBeenCalledWith(
        mockUpdateModelAccessRequest,
        mockContext.queryOptions,
      );
    });

    it('should throw error if model access update operation fails', async () => {
      const modelAccessService = new ModelAccessService();
      const mockContext: IRequestContext = {
        payload: mockUpdateModelAccessRequest,
        orgId: 'ORG-1234',
        isEncryptionRequired: false,
        recordId: 'MA-1234',
        queryOptions: {
          where: {
            modelAccessId: 'MA-1234',
            version: 1,
            modelOwnerOrg: 'ORG-1234',
          },
          returning: true,
        },
      };

      const expectedError = new Error('Internal Server Error');
      jest.spyOn(ModelAccess, 'update').mockImplementation(() => {
        throw expectedError;
      });

      try {
        await modelAccessService.updateModelAccess(mockContext);
      } catch (err) {
        expect(ModelAccess.update).toHaveBeenCalledWith(
          mockUpdateModelAccessRequest,
          mockContext.queryOptions,
        );
        expect(err.message).toBe('Internal Server Error');
      }
    });
  });
});
