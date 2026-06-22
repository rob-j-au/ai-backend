/**
 * Response codes
 */
export const responseCodes = {
  S_001: 'S_001',
  S_002: 'S_002',
  E_AUTHZ_001: 'E_AUTHZ_001',
  E_AUTHZ_002: 'E_AUTHZ-002',
  E_AUTHZ_003: 'E_AUTHZ_003',
  E_VAL_001: 'E_VAL_001',
  E_VAL_002: 'E_VAL_002',
  E_VAL_003: 'E_VAL_003',
  E_VAL_004: 'E_VAL_004',
  E_VAL_005: 'E_VAL_005',
  E_VAL_006: 'E_VAL_006',
  E_RBAC_001: 'E_RBAC_001',
  E_DB_001: 'E_DB_001',
  E_CSPR_001: 'E_CSPR_001',
  E_MPRVDR_001: 'E_MPRVDR_001',
  E_MPRVDR_002: 'E_MPRVDR_002',
  E_SRVR_001: 'E_SRVR_001',
  E_VAL_007: 'E_VAL_007',
  E_VAL_008: 'E_VAL_008',
  E_VAL_009: 'E_VAL_009',
  E_VAL_010: 'E_VAL_010',
  E_VAL_011: 'E_VAL_011',
  E_VAL_012: 'E_VAL_012',
  E_VAL_013: 'E_VAL_013',
};
export const httpStatusCodes = {
  HTTP_OK: 200,
  HTTP_CREATED: 201,
  HTTP_UNAUTHORIZED: 401,
  HTTP_FORBIDDEN: 403,
  HTTP_BADREQUEST: 400,
  HTTP_INTERNAL_SERVER_ERROR: 500,
  HTTP_NOTFOUND: 404,
};
export const responseCodeToHttpStatusMapping = {
  S_001: {
    status_code: httpStatusCodes.HTTP_CREATED,
    message: 'Creation successful',
  },
  S_002: {
    status_code: httpStatusCodes.HTTP_OK,
    message: 'Update/GetAll/GetById/Delete successful',
  },
  E_AUTHZ_001: {
    status_code: httpStatusCodes.HTTP_UNAUTHORIZED,
    message: 'Authorization header missing in the API request',
  },
  E_AUTHZ_002: {
    status_code: httpStatusCodes.HTTP_UNAUTHORIZED,
    message: 'Invalid access token',
  },
  E_AUTHZ_003: {
    status_code: httpStatusCodes.HTTP_UNAUTHORIZED,
    message: 'Required parameter(s) missing in header',
  },
  E_RBAC_001: {
    status_code: httpStatusCodes.HTTP_FORBIDDEN,
    message: 'RBAC Error, role is not allowed to invoke API',
  },
  E_VAL_001: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Required parameter missing: $1',
  },
  E_VAL_002: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Invalid state transition from $1 to $2 ',
  },
  E_VAL_003: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Unknown value  for $1 provided',
  },
  E_VAL_004: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Invalid value for: $1',
  },
  E_VAL_005: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Attempted to update a disallowed attribute $1',
  },
  E_VAL_006: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Required header missing',
  },
  E_VAL_007: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message:
      'Record ID is missing from the database, version mismatch, or organization does not have permission to update this record.',
  },
  E_VAL_008: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Attempted to update an archived record $1',
  },
  E_VAL_009: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Attribute $1 is required if the value of $2 is $3',
  },
  E_VAL_010: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Attempted to update access request for record $1 with status $2',
  },
  E_VAL_011: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message:
      "Logged in user's org $1 is not the owner of record $2(record owner org: $3), hence can not approved/reject/revoke access request.",
  },
  E_VAL_012: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message:
      "Logged in user's org $1 is not the dataset access requestor(requestor org is $2), hence can not cancel access request record $3.",
  },
  E_VAL_013: {
    status_code: httpStatusCodes.HTTP_BADREQUEST,
    message: 'Attempted to update a deleted record $1',
  },
  E_DB_001: {
    status_code: httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
    message: 'Database error',
  },
  E_CSPR_001: {
    status_code: httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
    message: 'Deploy could not be submitted to casper blockchain.',
  },
  E_MPRVDR_001: {
    status_code: httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
    message: 'Authentication error from model provider API',
  },
  E_MPRVDR_002: {
    status_code: httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
    message: 'Internal error from model provider API',
  },
  E_SRVR_001: {
    status_code: httpStatusCodes.HTTP_INTERNAL_SERVER_ERROR,
    message: 'Server Error',
  },
};
export enum EntityPrefixes {
  DATASETS = 'DS',
  DATASET_ACCESS = 'DSA',
  MODELS = 'M',
  MODEL_ACCESS = 'MA',
  CONTEXTS = 'CTX',
  SESSIONS = 'S',
  ISSUES = 'I',
}
export enum PGTableNames {
  DATASETS = 'datasets',
  MODELS = 'models',
  DATASET_ACCESS = 'dataset_access',
  MODEL_ACCESS = 'model_access',
  CONTEXTS = 'contexts',
  SESSIONS = 'sessions',
  ISSUES = 'issues',
}
export enum DeployStates {
  UNPROCESSED = 'unprocessed',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  DEPLOY_FAILED = 'deploy_failed',
  DEPLOY_TIMED_OUT = 'timed_out',
  DEPLOY_NA = 'na',
}
export enum AccessRequestStatus {
  NONE = 'none',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  REVOKED = 'revoked',
  CANCELLED = 'cancelled',
}
export enum MandatoryCustomAttributeValues {
  YES = 'yes',
  NO = 'no',
  NOT_VERIFIED = 'not_verified',
}
export enum EntityStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  DEPRECATED = 'deprecated',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}
export enum Entities {
  DATASETS = 'datasets',
  MODELS = 'models',
  DATASET_ACCESS = 'dataset_access',
  MODEL_ACCESS = 'model_access',
  CONTEXTS = 'contexts',
  SESSIONS = 'sessions',
  ISSUES = 'issues',
}
export enum EntityVisibility {
  PRIVATE = 'private',
  PROTECTED = 'protected',
}
export enum GovernancePlatform {
  NONE = 'none',
  GOV = 'x.gov',
  OTHER = 'other',
}
export const DatasetStatusFlow = {
  draft: {
    allowedAttributes: [
      'dsName',
      'dsType',
      'dsDescription',
      'dsPromoText',
      'dsUrl',
      'dsHash',
      'dsTags',
      'dsCustomAttrs',
      'dsVisibility',
      'status',
      'piiFree',
      'hapFree',
      'copyrightFree',
    ],
  },
  published: {
    allowedAttributes: [
      'dsDescription',
      'dsPromoText',
      'status',
      'dsTags',
      'dsVisibility',
      'piiFree',
      'hapFree',
      'copyrightFree',
    ],
  },
  deprecated: {
    allowedAttributes: ['status'],
  },
  archived: {
    allowedAttributes: [],
  },
  deleted: {
    allowedAttributes: [],
  },
};
export const modelStatusFlow = {
  draft: {
    allowedAttributes: [
      'modelName',
      'modelDescription',
      'modelPromoText',
      'modelCardUrl',
      'modelTags',
      'piiFree',
      'hapFree',
      'copyrightFree',
      'biasFree',
      'modelCustomAttrs',
      'modelVisibility',
      'braveaiDsIds',
      'otherDs',
      'governancePlatform',
      'status',
    ],
  },
  published: {
    allowedAttributes: [
      'modelDescription',
      'modelPromoText',
      'modelTags',
      'status',
      'piiFree',
      'hapFree',
      'copyrightFree',
      'biasFree',
    ],
  },
  deprecated: {
    allowedAttributes: ['status'],
  },
  archived: {
    allowedAttributes: [],
  },
  deleted: {
    allowedAttributes: [],
  },
};
export enum SubscriptionType {
  TRIAL = 'trial',
  STANDARD = 'standard',
}
export const RecordIdMap = {
  datasets: 'dsId',
  models: 'modelId',
  dataset_access: 'dsAccessId',
  model_access: 'modelAccessId',
  contexts: 'contextId',
  sessions: 'sessionId',
  issues: 'issueId',
};
