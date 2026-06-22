import { DatasetService } from '../../src/datasets/dataset_service';
import { EntityCodeFlow } from '../../src/codeflow/codeflow';
import { Dataset } from '../../src/datasets/dataset';
import { IDataset, IDatasetExtended } from '../../src/datasets/idataset';
import {
  mockDataset,
  mockExternalDataset,
  mockUpdateDataset,
  mockExternalDatasetWithApprovedAccess,
} from '../mock_data/mock_datasets';
import { IRequestContext } from '../../src/codeflow/request_context';
import { RepositoryHelper } from '../../src/helpers/repository_helper';
import { WhereOptions, Op, IncludeOptions } from 'sequelize';
import { DatasetAccess } from '../../src/dataset_access/dataset_access';

jest.mock('../../src/datasets/dataset');
jest.mock('../../src/codeflow/codeflow');
jest.mock('../../src/helpers/sequelize_helper', () => jest.fn());

describe('DatasetService', () => {
  describe('createDataset', () => {
    it('should create a dataset draft record in the database only', async () => {
      const datasetService = new DatasetService();
      const mockContext: IRequestContext = {
        payload: mockDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      (Dataset.create as jest.Mock).mockResolvedValueOnce(mockDataset);

      await datasetService.createDataset(mockContext);
      expect(Dataset.create).toHaveBeenCalledWith(mockDataset);
    });
    it('should publish a dataset record in the offchain and blockchain', async () => {
      const datasetService = new DatasetService();
      const mockContext: IRequestContext = {
        payload: mockExternalDataset,
        isEncryptionRequired: false,
        orgId: 'org1',
      };
      (Dataset.create as jest.Mock).mockResolvedValueOnce(mockDataset);
      (EntityCodeFlow.prototype.transition as jest.Mock).mockResolvedValueOnce(
        mockDataset,
      );

      await datasetService.createDataset(mockContext);
      expect(EntityCodeFlow.prototype.transition).toHaveBeenCalledWith(
        'datasets',
        mockContext,
      );
    });
  });
});

describe('findAllDatasets', () => {
  it('should return all dataset records from the database', async () => {
    const datasetService = new DatasetService();
    const mockDataset_2 = mockDataset;
    mockDataset_2.dsId = '2';
    const mockDatasets: IDataset[] = [mockDataset, mockDataset_2];

    (Dataset.findAll as jest.Mock).mockResolvedValueOnce(mockDatasets);
    const result = await datasetService.findAllDatasets();
    expect(Dataset.findAll).toHaveBeenCalled();
    expect(result).toEqual(mockDatasets);
  });
});

describe('findDatasetById', () => {
  it('should return a dataset record by ID from the database', async () => {
    const datasetService = new DatasetService();
    const condition = { dsId: '1' };
    jest
      .spyOn(Dataset, 'findOne')
      .mockResolvedValueOnce(mockDataset as Dataset);
    const result = await datasetService.findDatasetById(condition);
    expect(Dataset.findOne).toHaveBeenCalledWith({ where: condition });
    expect(result).toEqual(mockDataset);
  });
});

describe('updateDataset', () => {
  it('should update a dataset record in draft state only in offchain', async () => {
    const datasetService = new DatasetService();

    const mockContext: IRequestContext = {
      payload: mockDataset,
      orgId: 'ORG-1234',
      isEncryptionRequired: false,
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

    const mockUpdateResult = [1, [{ ...mockContext.payload }]];

    (Dataset.update as jest.Mock).mockResolvedValueOnce(mockUpdateResult);

    await datasetService.updateDataset(mockContext);
    expect(Dataset.update).toHaveBeenCalledWith(mockDataset, {
      where: {
        dsId: 'DS-1234',
        version: 1,
        dsOwnerOrg: 'ORG-1234',
      },
      returning: true,
    });
  });
  it('should update a dataset record in published state in both offchain and blockchain', async () => {
    const datasetService = new DatasetService();

    const mockContext: IRequestContext = {
      payload: mockExternalDataset,
      orgId: 'ORG-12345',
      isEncryptionRequired: false,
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

    const mockUpdateResult = [1, [{ ...mockContext.payload }]];

    (Dataset.update as jest.Mock).mockResolvedValueOnce(mockUpdateResult);
    (EntityCodeFlow.prototype.transition as jest.Mock).mockResolvedValueOnce(
      mockUpdateResult,
    );
    await datasetService.updateDataset(mockContext);
    expect(EntityCodeFlow.prototype.transition).toHaveBeenCalledWith(
      'datasets',
      mockContext,
    );
  });

  it('should throw error if dataset update operation fails', async () => {
    const datasetService = new DatasetService();
    const mockContext: IRequestContext = {
      payload: mockUpdateDataset,
      orgId: 'ORG-1234',
      isEncryptionRequired: false,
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

    const expectedError = new Error('Internal Server Error');
    jest.spyOn(Dataset, 'update').mockImplementation(() => {
      throw expectedError;
    });

    try {
      await datasetService.updateDataset(mockContext);
    } catch (err) {
      expect(Dataset.update).toHaveBeenCalledWith(
        mockUpdateDataset,
        mockContext.queryOptions,
      );
      expect(err.message).toBe('Internal Server Error');
    }
  });
});

describe('findAllExternalDatasetsWithApprovedAccess', () => {
  it('should return external datasets with approved access', async () => {
    const datasetService = new DatasetService();
    const requestorOrgId = 'ORG-12345';
    const where: WhereOptions = {
      dsOwnerOrg: { [Op.ne]: requestorOrgId },
    };
    const attributes: string[] = [
      'dsId',
      'dsName',
      'dsDescription',
      'dsPromoText',
      'dsUrl',
      'status',
      'dsVisibility',
      'dsOwnerOrg',
      'dsTags',
      'dsCustomAttrs',
      'dsHash',
    ];

    const include: IncludeOptions = {
      model: DatasetAccess,
      attributes: [
        'dsAccessId',
        'status',
        'requestorOrg',
        'requestorId',
        'dsOwnerOrg',
      ],
      where: {
        status: {
          [Op.eq]: 'approved',
        },
      },
    };
    jest
      .spyOn(RepositoryHelper, 'findAllDatasetsIncludeAssociations')
      .mockResolvedValueOnce(
        mockExternalDatasetWithApprovedAccess as Partial<IDatasetExtended>[],
      );
    const result =
      await datasetService.findAllExternalDatasetsWithApprovedAccess(
        requestorOrgId,
      );
    expect(
      RepositoryHelper.findAllDatasetsIncludeAssociations,
    ).toHaveBeenCalledWith(
      where,
      attributes,
      null,
      include,
      'updatedTimestamp',
      'desc',
    );

    expect(result).toEqual(mockExternalDatasetWithApprovedAccess);
  });
  it('should throw error when unable to return external datasets with approved access', async () => {
    const datasetService = new DatasetService();
    const requestorOrgId = 'ORG-12345';

    const where: WhereOptions = {
      dsOwnerOrg: { [Op.ne]: requestorOrgId },
    };
    const attributes: string[] = [
      'dsId',
      'dsName',
      'dsDescription',
      'dsPromoText',
      'dsUrl',
      'status',
      'dsVisibility',
      'dsOwnerOrg',
      'dsTags',
      'dsCustomAttrs',
      'dsHash',
    ];

    const include: IncludeOptions = {
      model: DatasetAccess,
      attributes: [
        'dsAccessId',
        'status',
        'requestorOrg',
        'requestorId',
        'dsOwnerOrg',
      ],
      where: {
        status: {
          [Op.eq]: 'approved',
        },
      },
    };
    const expectedError = new Error('Database Error');
    jest
      .spyOn(RepositoryHelper, 'findAllDatasetsIncludeAssociations')
      .mockImplementation(() => {
        throw expectedError;
      });

    try {
      await datasetService.findAllExternalDatasetsWithApprovedAccess(
        requestorOrgId,
      );
    } catch (err) {
      expect(
        RepositoryHelper.findAllDatasetsIncludeAssociations,
      ).toHaveBeenCalledWith(
        where,
        attributes,
        null,
        include,
        'updatedTimestamp',
        'desc',
      );
      expect(err.message).toBe('Database Error');
    }
  });
});
