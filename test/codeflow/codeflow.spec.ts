import {
  createEntity,
  updateEntity,
  updateDeployHash,
} from '../../src/codeflow/codeflow_utils';
import {
  getPublicKey,
  constructBlockchainPayload,
  createBlockchainEntity,
  updateBlockchainEntity,
} from '../../src/codeflow/bc_codeflow_utils';

import { Entities } from '../../src/constants/constants';
import { IRequestContext } from '../../src/codeflow/request_context';
import { FlowType } from '../../src/codeflow/pipelines';
import { EntityCodeFlow } from '../../src/codeflow/codeflow';
import { mockDataset } from '../mock_data/mock_datasets';

jest.mock('../../src/codeflow/codeflow_utils');
jest.mock('../../src/codeflow/bc_codeflow_utils');

describe.only('Codeflow', () => {
  describe('transition', () => {
    it('should execute create dataset pipeline successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      const codeflow = new EntityCodeFlow(FlowType.CREATE);
      (createEntity as jest.Mock).mockResolvedValueOnce(mockDataset);
      (getPublicKey as jest.Mock).mockResolvedValueOnce('78718');
      (constructBlockchainPayload as jest.Mock).mockResolvedValueOnce(
        'mockDataset',
      );
      (createBlockchainEntity as jest.Mock).mockResolvedValueOnce(
        'HASH23238989',
      );
      (updateDeployHash as jest.Mock).mockResolvedValue('');

      await codeflow.transition(Entities.DATASETS, mockContext);

      expect(createEntity).toHaveBeenCalledWith(Entities.DATASETS, mockContext);
      expect(getPublicKey).toHaveBeenCalledWith(Entities.DATASETS, mockContext);
      expect(constructBlockchainPayload).toHaveBeenCalledWith(
        Entities.DATASETS,
        mockContext,
      );
      expect(createBlockchainEntity).toHaveBeenCalledWith(
        Entities.DATASETS,
        mockContext,
      );
      expect(updateDeployHash).toHaveBeenCalledWith(
        Entities.DATASETS,
        mockContext,
      );
    });
    it('should execute update dataset pipeline successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        recordId: '123',
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      const codeflow = new EntityCodeFlow(FlowType.UPDATE);
      (updateEntity as jest.Mock).mockResolvedValueOnce(mockDataset);
      (getPublicKey as jest.Mock).mockResolvedValueOnce('78718');
      (constructBlockchainPayload as jest.Mock).mockResolvedValueOnce(
        'mockDataset',
      );
      (updateBlockchainEntity as jest.Mock).mockResolvedValueOnce(
        'HASH23238989',
      );
      (updateDeployHash as jest.Mock).mockResolvedValue('');

      await codeflow.transition(Entities.DATASETS, mockContext);

      expect(updateEntity).toHaveBeenCalledWith(Entities.DATASETS, mockContext);
      expect(getPublicKey).toHaveBeenCalledWith(Entities.DATASETS, mockContext);
      expect(constructBlockchainPayload).toHaveBeenCalledWith(
        Entities.DATASETS,
        mockContext,
      );
      expect(updateBlockchainEntity).toHaveBeenCalledWith(
        Entities.DATASETS,
        mockContext,
      );
      expect(updateDeployHash).toHaveBeenCalledWith(
        Entities.DATASETS,
        mockContext,
      );
    });
    it('should throw exception in case of error', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        recordId: '123',
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      const codeflow = new EntityCodeFlow(FlowType.UPDATE);
      (updateEntity as jest.Mock).mockResolvedValueOnce(mockDataset);
      (getPublicKey as jest.Mock).mockRejectedValue(
        new Error('Exception in getPublicKey'),
      );
      (constructBlockchainPayload as jest.Mock).mockResolvedValueOnce(
        mockDataset,
      );
      (createBlockchainEntity as jest.Mock).mockResolvedValueOnce(
        'HASH23238989',
      );
      (updateDeployHash as jest.Mock).mockResolvedValue('');

      await expect(
        codeflow.transition(Entities.MODELS, mockContext),
      ).rejects.toThrow('Exception in getPublicKey');
    });
  });
});
