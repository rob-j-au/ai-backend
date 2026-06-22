import { RepositoryHelper } from '../../src/helpers/repository_helper';
import { DatasetAccess } from '../../src/dataset_access/dataset_access';
import { Dataset } from '../../src/datasets/dataset';
import { WhereOptions, Op, IncludeOptions } from 'sequelize';
import { mockExternalDatasetWithApprovedAccess } from '../mock_data/mock_datasets';

jest.mock('../../src/datasets/dataset');
jest.mock('../../src/helpers/sequelize_helper', () => jest.fn());

describe('RepositoryHelper', () => {
  describe('findAllDatasetsIncludeAssociations', () => {
    it('should return external datasets with approved access', async () => {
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

      (Dataset.findAll as jest.Mock).mockResolvedValueOnce(
        mockExternalDatasetWithApprovedAccess,
      );
      const result = await RepositoryHelper.findAllDatasetsIncludeAssociations(
        where,
        attributes,
        undefined,
        include,
        'updatedTimestamp',
        'desc',
      );

      expect(Dataset.findAll).toHaveBeenCalled();
      expect(result).toEqual(mockExternalDatasetWithApprovedAccess);
    });
  });

  describe('findAllDatasetsIncludeAssociations', () => {
    it('should throw error when unable to return external datasets with approved access', async () => {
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
      (Dataset.findAll as jest.Mock).mockImplementation(() => {
        throw expectedError;
      });

      try {
        await RepositoryHelper.findAllDatasetsIncludeAssociations(
          where,
          attributes,
          undefined,
          include,
          'updatedTimestamp',
          'desc',
        );
      } catch (err) {
        expect(Dataset.findAll).toHaveBeenCalled();
        expect(err.message).toBe('Database Error');
      }
    });
  });
});
