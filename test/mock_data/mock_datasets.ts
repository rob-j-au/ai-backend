import { IDatasetExtended } from '../../src/datasets/idataset';

export const mockDataset = {
  dsId: '1',
  dsName: 'BloomBerg data',
  dsType: 'training_ds',
  dsDescription: 'Financial Services data from bloomberg 2023 articles',
  dsPromoText: 'Financial Services data from bloomberg 2023 articles',
  dsOwnerOrg: 'ORG-12345',
  dsUrl: 'https://www.bloomberg.com/dsx/v1',
  dsHash: 'xxxx',
  status: 'draft',
  dsVisibility: 'private',
  governancePlatform: 'x.gov',
  deployHash: 'GFGFGF^%^%',
  createdBy: 'USER-101',
  updatedBy: 'USER-101',
  piiFree: 'not_verified',
  hapFree: 'not_verified',
  copyrightFree: 'not_verified',
};

export const mockExternalDataset = {
  dsId: '2',
  dsName: 'BloomBerg data',
  dsType: 'training_ds',
  dsDescription: 'Financial Services data from bloomberg 2023 articles',
  dsPromoText: 'Financial Services data from bloomberg 2023 articles',
  dsOwnerOrg: 'ORG-12345',
  status: 'published',
  dsVisibility: 'protected',
  dsUrl: 'https://www.bloomberg.com/dsx/v1',
  dsHash: 'xxxx',
  governancePlatform: 'x.gov',
  deployHash: 'GFGFGF^%^%',
  createdBy: 'USER-101',
  updatedBy: 'USER-101',
  piiFree: 'not_verified',
  hapFree: 'not_verified',
  copyrightFree: 'not_verified',
};

export const mockUpdateDataset = {
  updatedBy: 'USER-123',
  status: 'draft',
  version: 2,
  dsName: 'BloomBerg data',
};

export const mockExternalDatasetWithApprovedAccess: Partial<IDatasetExtended>[] =
  [
    {
      dsId: '2',
      dsName: 'BloomBerg data',
      dsType: 'training_ds',
      dsDescription: 'Financial Services data from bloomberg 2023 articles',
      dsPromoText: 'Financial Services data from bloomberg 2023 articles',
      dsOwnerOrg: 'ORG-99999',
      status: 'published',
      dsVisibility: 'protected',
      dsUrl: 'https://www.bloomberg.com/dsx/v1',
      dsHash: 'xxxx',
      dsTags: ['finance', 'insurance', 'rag'],
      dsCustomAttrs: [
        {
          key: 'profanity_check',
          value: 'pass',
        },
      ],
      DatasetAccesses: [
        {
          dsAccessId: 'DSA-1716533616417',
          status: 'approved',
          requestorOrg: 'ORG-12345',
          requestorId: 'USER-101',
          dsOwnerOrg: 'ORG-99999',
        },
      ],
    },
  ];
