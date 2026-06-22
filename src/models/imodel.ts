export interface IModel {
  modelId: string;
  modelName: string;
  modelDescription: string;
  modelPromoText: string;
  modelCardUrl: string;
  modelTags?: string[];
  piiFree: string;
  hapFree: string;
  copyrightFree: string;
  biasFree: string;
  modelCustomAttrs?: { key: string; value: string }[];
  modelOwnerOrg: string;
  modelVisibility: string;
  braveaiDsIds?: string[];
  otherDs?: string[];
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

export interface IModelUpdate {
  modelName?: string;
  modelDescription?: string;
  modelPromoText?: string;
  modelCardUrl?: string;
  modelTags?: string[];
  piiFree?: string;
  hapFree?: string;
  copyrightFree?: string;
  biasFree?: string;
  modelCustomAttrs?: { key: string; value: string }[];
  modelVisibility?: string;
  braveaiDsIds?: string[];
  otherDs?: string[];
  governancePlatform: string;
  status: string;
  version: number;
  deployHash?: string;
  deployStatus?: string;
  updatedBy: string;
}
