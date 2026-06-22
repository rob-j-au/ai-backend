import {
  IModelAccess,
  IModelAccessUpdate,
} from '../../src/model_access/imodel_access';

export const mockModelAccessRequest = {
  modelAccessId: 'MA-21324',
  modelId: 'M-1234',
  modelName: 'Test Dataset',
  modelOwnerOrg: 'ORG-12345',
  requestorId: 'USR1-67890',
  requestorOrg: 'ORG-67890',
  updatedBy: 'USR1-67890',
  status: 'submitted',
  requestorComments: 'Requesting a model to finetune a model',
  deployHash:
    '2ad2c18ae604133f5e8755444264c36355a57949a1fa967e7ce579ff064ee605',
  deployStatus: 'unprocessed',
} satisfies IModelAccess;

export const mockUpdateModelAccessRequest = {
  updatedBy: 'USER-123',
  status: 'approved',
  version: 2,
  approverComments: 'approved',
} satisfies IModelAccessUpdate;
