import { ModelService } from '../../src/models/model_service';
import { EntityCodeFlow } from '../../src/codeflow/codeflow';
import { mockModel, mockUpdateModel } from '../mock_data/mock_models';
import { IRequestContext } from '../../src/codeflow/request_context';
import { IModel } from '../../src/models/imodel';
import { Model } from '../../src/models/model';

jest.mock('../../src/models/model');
jest.mock('../../src/codeflow/codeflow');

describe('ModelService', () => {
  describe('createModel', () => {
    it('should create a model record in the database', async () => {
      const modelService = new ModelService();
      const mockContext: IRequestContext = {
        payload: mockModel,
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      (Model.create as jest.Mock).mockResolvedValueOnce(mockModel);
      (EntityCodeFlow.prototype.transition as jest.Mock).mockResolvedValueOnce(
        mockModel,
      );

      await modelService.createModel(mockContext);
      expect(EntityCodeFlow.prototype.transition).toHaveBeenCalledWith(
        'models',
        mockContext,
      );
    });
  });
});

describe('findAllModels', () => {
  it('should return all model records from the database', async () => {
    const modelService = new ModelService();
    const model = mockModel;
    model.modelId = '2';
    const mockModels: IModel[] = [model, mockModel];

    (Model.findAll as jest.Mock).mockResolvedValueOnce(mockModels);
    const result = await modelService.findAllModels();
    expect(Model.findAll).toHaveBeenCalled();
    expect(result).toEqual(mockModels);
  });
});

describe('findModelById', () => {
  it('should return a model record by ID from the database', async () => {
    const modelService = new ModelService();
    const condition = { modelId: '1' };
    jest.spyOn(Model, 'findOne').mockResolvedValueOnce(mockModel as Model);
    const result = await modelService.findModelById(condition);
    expect(Model.findOne).toHaveBeenCalledWith({ where: condition });
    expect(result).toEqual(mockModel);
  });
});

describe('updateModel', () => {
  it('should update a model record', async () => {
    const modelService = new ModelService();

    const mockContext: IRequestContext = {
      payload: {
        modelName: 'BloomBerg Model',
        status: 'draft',
        updatedBy: 'USER-123',
        version: 2,
      },
      orgId: 'ORG-1234',
      isEncryptionRequired: false,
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

    const mockUpdateResult = [1, [{ ...mockContext.payload }]];

    (Model.update as jest.Mock).mockResolvedValueOnce(mockUpdateResult);
    (EntityCodeFlow.prototype.transition as jest.Mock).mockResolvedValueOnce(
      mockUpdateResult,
    );
    await modelService.updateModel(mockContext);
    expect(Model.update).toHaveBeenCalledWith(
      {
        modelName: 'BloomBerg Model',
        status: 'draft',
        updatedBy: 'USER-123',
        version: 2,
      },
      {
        where: {
          modelId: 'M-1234',
          version: 1,
          modelOwnerOrg: 'ORG-1234',
        },
        returning: true,
      },
    );
  });

  it('should throw error if model update operation fails', async () => {
    const modelService = new ModelService();
    const mockContext: IRequestContext = {
      payload: mockUpdateModel,
      orgId: 'ORG-1234',
      isEncryptionRequired: false,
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

    const expectedError = new Error('Internal Server Error');
    jest.spyOn(Model, 'update').mockImplementation(() => {
      throw expectedError;
    });

    try {
      await modelService.updateModel(mockContext);
    } catch (err) {
      expect(Model.update).toHaveBeenCalledWith(
        mockUpdateModel,
        mockContext.queryOptions,
      );
      expect(err.message).toBe('Internal Server Error');
    }
  });
});
