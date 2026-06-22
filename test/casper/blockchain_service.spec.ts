import { IRequestContext } from '../../src/codeflow/request_context';
import { mockDataset, mockUpdateDataset } from '../mock_data/mock_datasets';
import {
  BlockchainService,
  bcServiceInstance,
} from '../../src/casper/blockchain_service';
import { mockModel, mockUpdateModel } from '../mock_data/mock_models';
import { IDataset, IDatasetUpdate } from '../../src/datasets/idataset';
import { IModel, IModelUpdate } from '../../src/models/imodel';
import { IDatasetAccess } from '../../src/dataset_access/idataset_access';
import { mockDatasetAccessRequest } from '../mock_data/mock_dataset_access_request';
import { ContractEntityType } from '../../src/casper/contract';

describe('Blockchain Service', () => {
  const signAndSendDeployWithRetryMock = jest
    .spyOn(BlockchainService.prototype, 'signAndSendDeployWithRetry')
    .mockImplementation(async () => {
      return '433245146edaf5a1302a1afcfdfdd2323c92ca749fccb6f0865d73a32e3f15cb';
    });

  const orgPublicKey =
    '0124ce310ccdd6d11e6ad163615009aed87c02a3f7aa2a21a6a7b38ffa55778188';

  describe('Store entities', () => {
    it('should create a dataset successfully', async () => {
      const mockContext: IRequestContext<IDataset> = {
        payload: mockDataset,
        bcPayload: mockDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
        orgPublicKey,
      };

      await bcServiceInstance.createDataset(mockContext);

      expect(signAndSendDeployWithRetryMock).toHaveBeenCalled();
    });

    it('should create a model successfully', async () => {
      const mockContext: IRequestContext<IModel> = {
        payload: mockModel,
        bcPayload: mockModel,
        isEncryptionRequired: false,
        orgId: 'org1',
        orgPublicKey,
      };

      await bcServiceInstance.createModel(mockContext);

      expect(signAndSendDeployWithRetryMock).toHaveBeenCalled();
    });

    it('should create a model context successfully', async () => {
      const mockContext: IRequestContext = {
        payload: mockDataset,
        bcPayload: mockDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
        orgPublicKey,
      };

      await bcServiceInstance.createModelContext(mockContext);

      expect(signAndSendDeployWithRetryMock).toHaveBeenCalled();
    });
  });

  describe('Update entities', () => {
    it('should update dataset', async () => {
      const mockContext: IRequestContext<IDatasetUpdate> = {
        payload: mockUpdateDataset,
        bcPayload: mockUpdateDataset,
        isEncryptionRequired: false,
        orgPublicKey,
        orgId: 'ORG-1234',
        recordId: 'DS-1234',
        queryOptions: {
          where: {
            dsId: 'DS-1234',
            version: 1,
            dsOwnerOrg: 'ORG-1234',
          },
          returning: true,
        },
      };

      await bcServiceInstance.updateDataset(mockContext);

      expect(signAndSendDeployWithRetryMock).toHaveBeenCalled();
    });

    it('should update model', async () => {
      const mockContext: IRequestContext<IModelUpdate> = {
        payload: mockUpdateModel,
        bcPayload: mockUpdateModel,
        isEncryptionRequired: false,
        orgPublicKey,
        orgId: 'ORG-1234',
        recordId: 'M-1234',
        queryOptions: {
          where: {
            modelId: 'M-1234',
            version: 1,
            modelOwnerOrg: 'ORG-1234',
          },
          returning: true,
        },
      };

      await bcServiceInstance.updateModel(mockContext);

      expect(signAndSendDeployWithRetryMock).toHaveBeenCalled();
    });

    // TODO: Enable this
    it.skip('should update model context', async () => {
      const mockContext: IRequestContext = {
        payload: mockUpdateDataset,
        bcPayload: mockUpdateDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
        orgPublicKey,
      };

      await bcServiceInstance.updateModelContext(mockContext);

      expect(signAndSendDeployWithRetryMock).toHaveBeenCalled();
    });
  });

  // TODO
  describe.skip('Deprecate entities', () => {
    it('should deprecate dataset/model/model context', async () => {});
  });

  describe.skip('Archive entities', () => {
    it('should archive dataset/model/model context', async () => {});
  });

  describe('Access request', () => {
    describe('create access request', () => {
      it('should create dataset access request', async () => {
        const mockContext: IRequestContext<IDatasetAccess> = {
          payload: mockDatasetAccessRequest,
          bcPayload: mockDatasetAccessRequest,
          isEncryptionRequired: false,
          orgPublicKey,
          orgId: 'ORG-1234',
          recordId: mockDatasetAccessRequest.dsAccessId,
        };

        await bcServiceInstance.requestDatasetAccess(mockContext);

        expect(signAndSendDeployWithRetryMock).toHaveBeenLastCalledWith(
          `${ContractEntityType.Dataset}_access`,
          expect.objectContaining({
            approvals: expect.anything(),
            hash: expect.anything(),
            header: expect.anything(),
            payment: expect.anything(),
            session: {
              storedContractByHash: {
                entryPoint: 'create_access_request',
                args: expect.anything(),
                hash: expect.anything(),
                tag: expect.anything(),
              },
            },
          }),
          orgPublicKey,
        );
      });
    });
    it('should update access request', async () => {});
  });
});
