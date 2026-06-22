import { AccessRequestStatus, Entities } from '@/constants';

export interface BaseAttributesV1 {
  entityId: string;
  name: string;
  version: string; // user-defined version
  customAttributes: Record<string, unknown>; // Flexible key-value for custom data
  timestamp: Date; // UTC format
  userId: string;
}
export interface DatasetAttributesV1 extends BaseAttributesV1 {
  parentId: string;
  trainingDataHash: string;
}
export interface ModelAttributesV1 extends BaseAttributesV1 {
  parentId: string;
  datasetIds: string[];
  otherDatasets: string[];
}
export interface ModelContextAttributesV1 extends BaseAttributesV1 {
  modelId: string;
}
export interface StatusAttributesV1 {
  status: unknown;
  timestamp: Date; // UTC format
  userId: string;
}

interface EntityStatusesV1 {
  status: unknown;
}
export interface BaseEntity {
  id: string;
  attributes: BaseAttributesV1;
  statuses: EntityStatusesV1[];
}
export interface DatasetEntity extends BaseEntity {
  attributes: DatasetAttributesV1;
}
export interface ModelEntity extends BaseEntity {
  attributes: ModelAttributesV1;
}
export interface ModelContextEntity extends BaseEntity {
  attributes: ModelContextAttributesV1;
}

export interface PendingDeploy {
  type: Entities;
  hash: string;
}

export interface AccessRequestAttributesV1 {
  accessRequestId: string;
  entityId: string;
  entityType: Entities; // dataset or model
  ownerOrgId: string;
  requestorUserId: string;
  requestorOrgId: string;
}

export interface AccessRequestStatusAttributesV1 {
  accessRequestId: string;
  status: AccessRequestStatus; // submitted/approved/rejected/revoked/cancelled
  updatedByUserId: string;
  timestamp: string;
  comment: string;
}

export interface AccessRequest {
  id: string;
  attributes: AccessRequestAttributesV1;
  statuses: AccessRequestStatusAttributesV1[]; //TODO last one in array is current?
}
