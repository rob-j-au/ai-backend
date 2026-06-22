import { IDatasetAccessSubset } from '../dataset_access/idataset_access';

export interface IDataset {
  dsId: string;
  dsName: string;
  dsType: string;
  dsDescription?: string;
  dsPromoText: string;
  dsOwnerOrg: string;
  dsUrl: string;
  dsHash: string;
  dsTags?: string[];
  piiFree: string;
  hapFree: string;
  copyrightFree: string;
  dsCustomAttrs?: { key: string; value: string }[];
  dsVisibility: string;
  governancePlatform: string;
  status: string;
  deprecationDate?: Date;
  createdBy: string;
  updatedBy: string;
  deployHash?: string;
  deployStatus?: string;
  version?: number;
  createdTimestamp?: Date;
  updatedTimestamp?: Date;
}

export interface IDatasetUpdate {
  dsName?: string;
  dsType?: string;
  dsDescription?: string;
  dsPromoText?: string;
  dsUrl?: string;
  dsHash?: string;
  dsTags?: string[];
  dsCustomAttrs?: { key: string; value: string }[];
  dsVisibility?: string;
  status?: string;
  piiFree?: string;
  copyrightFree?: string;
  hapFree?: string;
  version?: number;
}

export interface IDatasetExtended extends IDataset {
  DatasetAccesses?: IDatasetAccessSubset[];
}
