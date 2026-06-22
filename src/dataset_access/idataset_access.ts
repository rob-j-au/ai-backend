export interface IDatasetAccess {
  dsAccessId: string;
  dsId: string;
  dsName: string;
  dsOwnerOrg: string;
  requestorId: string;
  requestorOrg: string;
  updatedBy: string;
  status: string;
  requestorComments?: string;
  approverComments?: string;
  revocationComments?: string;
  cancellationComments?: string;
  deployHash?: string;
  deployStatus?: string;
}

export interface IDatasetAccessUpdate {
  updatedBy: string;
  status: string;
  version?: number;
  requestorComments?: string;
  approverComments?: string;
  revocationComments?: string;
  cancellationComments?: string;
}

export interface IDatasetAccessSubset {
  dsAccessId: string;
  dsOwnerOrg: string;
  requestorId: string;
  requestorOrg: string;
  status: string;
}
