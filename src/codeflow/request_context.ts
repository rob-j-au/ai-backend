import { IDataset, IDatasetUpdate } from '../datasets/idataset';
import { UpdateOptions } from 'sequelize/types';
import {
  IDatasetAccess,
  IDatasetAccessUpdate,
} from '../dataset_access/idataset_access';
import { IModel, IModelUpdate } from '../models/imodel';
import {
  IModelAccess,
  IModelAccessUpdate,
} from '../model_access/imodel_access';

export const RequestContextAttributes = {
  PAYLOAD: 'payload',
  BC_PAYLOAD: 'bcPayload',
  ORG_PUBLIC_KEY: 'orgPublicKey',
  DEPLOY_HASH: 'deployHash',
  ORG_ID: 'orgId',
  IS_ENCRYPTION_REQUIRED: 'isEncryptionRequired',
  QUERY_OPTIONS: 'queryOptions',
};

// Add other types corresponding to new entities like model, context etc to this alias
export type IEntity =
  | IDataset
  | IDatasetUpdate
  | IDatasetAccess
  | IDatasetAccessUpdate
  | IModel
  | IModelUpdate
  | IModelAccess
  | IModelAccessUpdate;

export interface IDeployEntity {
  deployHash?: string;
  deployStatus?: string;
}

export interface IRequestContext<T = IEntity> {
  payload: T;
  /** Record id to update/delete */
  recordId?: string;
  bcPayload?: unknown; //TODO: replace with appropriate type/alias once blockchain implementation is complete.
  orgPublicKey?: string;
  deployHash?: string;
  key?: string;
  orgId?: string;
  isEncryptionRequired: boolean;
  queryOptions?: UpdateOptions<IEntity>; // this shouldn't be T, it should be IEntity
}
