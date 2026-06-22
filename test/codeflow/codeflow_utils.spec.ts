import { createEntity, updateEntity } from '../../src/codeflow/codeflow_utils';
import { Entities, responseCodes } from '../../src/constants/constants';
import { Dataset } from '../../src/datasets/dataset';
import { IRequestContext } from '../../src/codeflow/request_context';
import { CustomError } from '../../src/errors/custom_error';
import { mockDataset } from '../mock_data/mock_datasets';

jest.mock('../../src/datasets/dataset');

describe('Codeflow_Utils', () => {
  describe('createEntity', () => {
    it('should create a dataset successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      (Dataset.create as jest.Mock).mockResolvedValueOnce(mockDataset);
      await createEntity(Entities.DATASETS, mockContext);
      expect(Dataset.create).toHaveBeenCalledWith(mockDataset);
    });

    it('should handle create dataset exceptions successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      (Dataset.create as jest.Mock).mockRejectedValue(
        new Error('Exception in dataset creation'),
      );

      await expect(
        createEntity(Entities.DATASETS, mockContext),
      ).rejects.toThrow(
        new CustomError(
          'Exception in dataset creation',
          responseCodes.E_DB_001,
        ),
      );
    });
  });

  describe('updateEntity', () => {
    it('should update a dataset successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        recordId: '123',
        isEncryptionRequired: false,
        orgId: 'org1',
        queryOptions: {
          where: {},
          returning: true,
        },
      };
      (Dataset.update as jest.Mock).mockResolvedValueOnce(mockDataset);
      await updateEntity(Entities.DATASETS, mockContext);
      expect(Dataset.update).toHaveBeenCalledWith(
        mockDataset,
        mockContext.queryOptions,
      );
    });

    it('should handle update dataset exceptions successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        recordId: '123',
        isEncryptionRequired: false,
        orgId: 'org1',
      };

      (Dataset.update as jest.Mock).mockRejectedValue(
        new Error('Exception in dataset updation'),
      );
      await expect(
        updateEntity(Entities.DATASETS, mockContext),
      ).rejects.toThrow(
        new CustomError(
          'Exception in dataset updation',
          responseCodes.E_DB_001,
        ),
      );
    });
  });
});
