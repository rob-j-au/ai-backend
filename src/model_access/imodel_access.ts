export interface IModelAccess {
  modelAccessId: string;
  modelId: string;
  modelName: string;
  modelOwnerOrg: string;
  requestorId: string;
  requestorOrg: string;
  subscriptionType?: string;
  updatedBy: string;
  status: string;
  requestorComments?: string;
  approverComments?: string;
  revocationComments?: string;
  cancellationComments?: string;
  deployHash?: string;
  deployStatus?: string;
  version?: number;
}

export interface IModelAccessUpdate {
  updatedBy: string;
  status: string;
  version: number;
  subscriptionType?: string;
  subscriptionEndDate?: string;
  requestorComments?: string;
  approverComments?: string;
  revocationComments?: string;
  cancellationComments?: string;
  deployHash?: string;
  deployStatus?: string;
}
