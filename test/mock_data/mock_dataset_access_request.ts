import {
  IDatasetAccess,
  IDatasetAccessUpdate,
} from '../../src/dataset_access/idataset_access';

export const mockDatasetAccessRequest = {
  dsAccessId: 'DSA-21324',
  dsId: 'DS-1234',
  dsName: 'Test Dataset',
  dsOwnerOrg: 'ORG-12345',
  requestorId: 'USR1-67890',
  requestorOrg: 'ORG-67890',
  updatedBy: 'USR1-67890',
  status: 'submitted',
  requestorComments: 'Requesting a dataset to funetune a model',
  deployHash:
    '2ad2c18ae604133f5e8755444264c36355a57949a1fa967e7ce579ff064ee605',
  deployStatus: 'unprocessed',
} satisfies IDatasetAccess;

export const mockUpdateDatasetAccessRequest = {
  updatedBy: 'USER-123',
  status: 'approved',
  version: 2,
  approverComments: 'approved',
} satisfies IDatasetAccessUpdate;
