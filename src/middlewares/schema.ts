import { body, header, param } from 'express-validator';
import {
  responseCodes,
  DatasetStatusFlow,
  modelStatusFlow,
} from '../constants/constants';
import { CommonUtils } from '../utils/common_utils';

const validateQualityFieldValueChange = (
  path: string,
  fieldValue: string,
  prevFieldValue: string,
  status: string,
  prevStatus: string,
): boolean => {
  if (
    prevStatus === 'published' &&
    status === 'published' &&
    prevFieldValue !== 'not_verified' &&
    fieldValue
  ) {
    throw new Error(`${responseCodes.E_VAL_005}||${path}`);
  }
  if (
    prevStatus === 'draft' &&
    status === 'published' &&
    !prevFieldValue &&
    !fieldValue
  ) {
    throw new Error(`${responseCodes.E_VAL_001}||${path}`);
  }
  return true;
};

export const datasetSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),

  body('status')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' }),

  body('dsName')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||dsName`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsName`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsName`)
    .bail({ level: 'request' }),

  body('dsType')
    .exists()
    .bail()
    .withMessage(responseCodes.E_VAL_001)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsType`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsType`)
    .bail({ level: 'request' }),

  body('dsHash')
    .if(body('status').exists().not().equals('draft'))
    .custom((value, { req }) => {
      if (!req.body.dsHash) {
        throw new Error(`${responseCodes.E_VAL_001}||dsHash`);
      }
      if (
        typeof req.body.dsHash !== 'string' ||
        req.body.dsHash.trim() === ''
      ) {
        throw new Error(`${responseCodes.E_VAL_004}||dsHash`);
      }
      return true;
    }),

  body('dsVisibility')
    .exists()
    .withMessage(responseCodes.E_VAL_001)
    .matches(/^(private|protected)$/)
    .withMessage(`${responseCodes.E_VAL_004}||dsVisibility`),
];

export const datasetUpdateSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  body('dsName')
    .optional()
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsName`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsName`)
    .bail({ level: 'request' }),
  body('dsType')
    .optional()
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsType`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsType`)
    .bail({ level: 'request' }),
  body('dsHash')
    .optional()
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsHash`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsHash`)
    .bail({ level: 'request' }),
  body('dsVisibility')
    .optional()
    .matches(/^(private|protected)$/)
    .withMessage(`${responseCodes.E_VAL_004}||dsVisibility`),

  body('version')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||version`)
    .bail({ level: 'request' })
    .isNumeric()
    .withMessage(`${responseCodes.E_VAL_004}||version`),

  body('prevStatus')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||prevStatus`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||prevStatus`)
    .bail({ level: 'request' })
    .custom((prevStatus, { req }) => {
      // Check if DatasetStatusFlow and prevStatus exist
      if (!DatasetStatusFlow || !DatasetStatusFlow[prevStatus]) {
        throw new Error(`${responseCodes.E_VAL_003}||prevStatus`);
      }
      // Block updates for archived status
      if (prevStatus === 'archived') {
        throw new Error(`${responseCodes.E_VAL_008}||${req.params.id}`);
      }
      // Block updates for deleted status
      if (prevStatus === 'deleted') {
        throw new Error(`${responseCodes.E_VAL_013}||${req.params.id}`);
      }
      const currentStatusConfig = DatasetStatusFlow[prevStatus];
      req.allowedAttributes = currentStatusConfig.allowedAttributes;
      return true;
    }),

  // Validate status transition
  body('status')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .custom((status, { req }) => {
      const prevStatus = req.body.prevStatus;
      // Validate the status transition
      const isValidStateTransition = CommonUtils.isValidStateTransition(
        'dataset',
        prevStatus,
        status,
      );
      if (!isValidStateTransition) {
        throw new Error(`${responseCodes.E_VAL_002}||${prevStatus}||${status}`);
      }
      return true;
    }),
  // Validate allowed attributes
  body().custom((body, { req }) => {
    const allowedAttributes = req.allowedAttributes || [];
    for (const key in body) {
      if (key === 'prevStatus' || key === 'status' || key === 'version') {
        continue;
      }
      if (!allowedAttributes.includes(key)) {
        throw new Error(`${responseCodes.E_VAL_005}||${key}`);
      }
    }
    return true;
  }),
];

export const requestDatasetAccessSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  body('dsId')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||dsId`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsId`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsId`)
    .bail({ level: 'request' }),
  body('dsName')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||dsName`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsName`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsName`)
    .bail({ level: 'request' }),
  body('dsOwnerOrg')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||dsOwnerOrg`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||dsOwnerOrg`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||dsOwnerOrg`)
    .bail({ level: 'request' }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(submitted)$/)
    .withMessage(`${responseCodes.E_VAL_004}||status`),
  body('requestorComments')
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||requestorComments`)
    .bail({ level: 'request' }),
];

export const processDatasetAccessSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  param('id')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||id`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' })
    .matches(/^DSA/)
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' }),
  body('dsOwnerOrg')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||dsOwnerOrg`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||dsOwnerOrg`)
    .bail({ level: 'request' })
    .custom((dsOwnerOrg, { req }) => {
      if (dsOwnerOrg != req.orgId) {
        throw new Error(
          `${responseCodes.E_VAL_011}||${req.orgId}||${req.params.id}||${dsOwnerOrg}}`,
        );
      }
      return true;
    }),
  body('prevStatus')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||prevStatus`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||prevStatus`)
    .bail({ level: 'request' }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(approved|rejected|revoked)$/)
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .custom((status, { req }) => {
      const prevStatus = req.body.prevStatus;
      const isValidStateTransition = CommonUtils.isValidStateTransition(
        'dataset_access',
        prevStatus,
        status,
      );
      if (!isValidStateTransition) {
        throw new Error(`${responseCodes.E_VAL_002}||${prevStatus}||${status}`);
      }
      return true;
    }),
  body('version')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||version`)
    .bail({ level: 'request' })
    .isNumeric()
    .withMessage(`${responseCodes.E_VAL_004}||version`),
  body('comments')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||comments`)
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||comments`)
    .bail({ level: 'request' }),
];

export const cancelDatasetAccessSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  param('id')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||id`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' })
    .matches(/^DSA/)
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' }),
  body('requestorOrg')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||requestorOrg`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||requestorOrg`)
    .bail({ level: 'request' })
    .custom((requestorOrg, { req }) => {
      if (requestorOrg != req.orgId) {
        throw new Error(
          `${responseCodes.E_VAL_012}||${req.orgId}||${requestorOrg}||${req.params.dsAccessId}}`,
        );
      }
      return true;
    }),
  body('prevStatus')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||prevStatus`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||prevStatus`)
    .bail({ level: 'request' }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(cancelled)$/)
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .custom((status, { req }) => {
      const prevStatus = req.body.prevStatus;
      // Validate the state transition
      const isValidStateTransition = CommonUtils.isValidStateTransition(
        'dataset_access',
        prevStatus,
        status,
      );
      if (!isValidStateTransition) {
        throw new Error(`${responseCodes.E_VAL_002}||${prevStatus}||${status}`);
      }
      return true;
    }),
  body('version')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||version`)
    .bail({ level: 'request' })
    .isNumeric()
    .withMessage(`${responseCodes.E_VAL_004}||version`),
  body('comments')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||comments`)
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||comments`)
    .bail({ level: 'request' }),
];

export const ModelSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  body('modelName')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||modelName`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||modelName`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||modelName`)
    .bail({ level: 'request' }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(draft|published)$/)
    .withMessage(responseCodes.E_VAL_004),
  body('modelVisibility')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||modelVisibility`)
    .matches(/^(private|protected)$/)
    .withMessage(`${responseCodes.E_VAL_004}||modelVisibility`),
  body('modelDescription').custom((modelDescription, { req }) => {
    if (req.body.status === 'published' && !modelDescription) {
      throw new Error(`${responseCodes.E_VAL_001}||modelDescription`);
    }
    return true;
  }),
  body('modelPromoText').custom((modelPromoText, { req }) => {
    if (req.body.status === 'published' && !modelPromoText) {
      throw new Error(`${responseCodes.E_VAL_001}||modelPromoText`);
    }
    return true;
  }),
  body('modelCardUrl').custom((modelCardUrl, { req }) => {
    if (req.body.status === 'published' && !modelCardUrl) {
      throw new Error(`${responseCodes.E_VAL_001}||modelCardUrl`);
    }
    return true;
  }),
  body('governancePlatform')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||governancePlatform`)
    .matches(/^(x.gov|others|none)$/)
    .withMessage(`${responseCodes.E_VAL_004}||governancePlatform`),
  body('piiFree')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||piiFree`)
    .matches(/^(yes|no|not_verified)$/)
    .withMessage(`${responseCodes.E_VAL_004}||piiFree`),
  body('hapFree')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||hapFree`)
    .matches(/^(yes|no|not_verified)$/)
    .withMessage(`${responseCodes.E_VAL_004}||hapFree`),
  body('copyrightFree')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||copyrightFree`)
    .matches(/^(yes|no|not_verified)$/)
    .withMessage(`${responseCodes.E_VAL_004}||copyrightFree`),
  body('biasFree')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||biasFree`)
    .matches(/^(yes|no|not_verified)$/)
    .withMessage(`${responseCodes.E_VAL_004}||biasFree`),
];

export const ModelUpdateSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  body('modelName')
    .optional()
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||modelName`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||modelName`)
    .bail({ level: 'request' }),
  body('modelVisibility')
    .optional()
    .matches(/^(private|protected)$/)
    .withMessage(`${responseCodes.E_VAL_004}||modelVisibility`)
    .custom((modelVisibility, { req }) => {
      if (
        req.body.prevModelVisibility === 'protected' &&
        modelVisibility === 'private' &&
        req.body.status === 'published'
      ) {
        throw new Error(`${responseCodes.E_VAL_002}||'protected'||'private'`);
      }
      return true;
    }),
  body('version')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||version`)
    .bail({ level: 'request' })
    .isNumeric()
    .withMessage(`${responseCodes.E_VAL_004}||version`),
  body('prevStatus')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||prevStatus`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||prevStatus`)
    .bail({ level: 'request' })
    .custom((prevStatus, { req }) => {
      if (!modelStatusFlow || !modelStatusFlow[prevStatus]) {
        throw new Error(`${responseCodes.E_VAL_003}||prevStatus`);
      }
      // Block updates for archived status
      if (prevStatus === 'archived') {
        throw new Error(`${responseCodes.E_VAL_008}||${req.params.id}`);
      }
      // Block updates for deleted status
      if (prevStatus === 'deleted') {
        throw new Error(`${responseCodes.E_VAL_013}||${req.params.id}`);
      }
      const currentStatusConfig = modelStatusFlow[prevStatus];
      req.allowedAttributes = currentStatusConfig.allowedAttributes;
      return true;
    }),

  // Validate status transition
  body('status')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .custom((status, { req }) => {
      const prevStatus = req.body.prevStatus;
      // Validate the status transition
      const isValidStateTransition = CommonUtils.isValidStateTransition(
        'model',
        prevStatus,
        status,
      );
      if (!isValidStateTransition) {
        throw new Error(`${responseCodes.E_VAL_002}||${prevStatus}||${status}`);
      }
      return true;
    }),
  body('piiFree').custom((piiFree, { req, path }) => {
    return validateQualityFieldValueChange(
      path,
      piiFree,
      req.body.prevPiiFree,
      req.body.status,
      req.body.prevStatus,
    );
  }),
  body('hapFree').custom((hapFree, { req, path }) => {
    return validateQualityFieldValueChange(
      path,
      hapFree,
      req.body.prevHapFree,
      req.body.status,
      req.body.prevStatus,
    );
  }),
  body('biasFree').custom((biasFree, { req, path }) => {
    return validateQualityFieldValueChange(
      path,
      biasFree,
      req.body.prevBiasFree,
      req.body.status,
      req.body.prevStatus,
    );
  }),
  body('copyrightFree').custom((copyrightFree, { req, path }) => {
    return validateQualityFieldValueChange(
      path,
      copyrightFree,
      req.body.prevCopyrightFree,
      req.body.status,
      req.body.prevStatus,
    );
  }),
  // Validate allowed attributes
  body().custom((body, { req }) => {
    const allowedAttributes = req.allowedAttributes || [];
    for (const key in body) {
      if (
        key === 'prevStatus' ||
        key === 'status' ||
        key === 'version' ||
        key === 'prevPiiFree' ||
        key === 'prevHapFree' ||
        key === 'prevCopyrightFree' ||
        key === 'prevBiasFree'
      ) {
        continue;
      }
      if (!allowedAttributes.includes(key)) {
        throw new Error(`${responseCodes.E_VAL_005}||${key}`);
      }
    }
    return true;
  }),
];

export const requestModelAccessSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  body('modelId')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||modelId`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||modelId`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||modelId`)
    .bail({ level: 'request' }),
  body('modelName')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||modelName`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||modelName`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||modelName`)
    .bail({ level: 'request' }),
  body('modelOwnerOrg')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||modelOwnerOrg`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||modelOwnerOrg`)
    .bail({ level: 'request' })
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||modelOwnerOrg`)
    .bail({ level: 'request' }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(submitted)$/)
    .withMessage(`${responseCodes.E_VAL_004}||status`),
  body('requestorComments')
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||requestorComments`)
    .bail({ level: 'request' }),
];

export const processModelAccessSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  param('id')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||id`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' })
    .matches(/^MA/)
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' }),
  body('modelOwnerOrg')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||modelOwnerOrg`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||modelOwnerOrg`)
    .bail({ level: 'request' })
    .custom((modelOwnerOrg, { req }) => {
      if (modelOwnerOrg != req.orgId) {
        throw new Error(
          `${responseCodes.E_VAL_011}||${req.orgId}||${req.params.id}||${modelOwnerOrg}}`,
        );
      }
      return true;
    }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(approved|rejected|revoked)$/)
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .custom((status, { req }) => {
      const prevStatus = req.body.prevStatus;
      // Validate the state transition
      const isValidStateTransition = CommonUtils.isValidStateTransition(
        'model_access',
        prevStatus,
        status,
      );
      if (!isValidStateTransition) {
        throw new Error(`${responseCodes.E_VAL_002}||${prevStatus}||${status}`);
      }
      return true;
    }),
  body('prevStatus')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||prevStatus`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||prevStatus`)
    .bail({ level: 'request' }),
  body('version')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||version`)
    .bail({ level: 'request' })
    .isNumeric()
    .withMessage(`${responseCodes.E_VAL_004}||version`),
  body('comments')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||comments`)
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||comments`)
    .bail({ level: 'request' }),
];

export const cancelModelAccessSchema = [
  header('Content-Type', 'is required')
    .exists()
    .withMessage(responseCodes.E_AUTHZ_001)
    .bail({ level: 'request' }),
  param('id')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||id`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' })
    .matches(/^MA/)
    .withMessage(`${responseCodes.E_VAL_004}||id`)
    .bail({ level: 'request' }),
  body('requestorOrg')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||requestorOrg`)
    .bail({ level: 'request' })
    .notEmpty()
    .bail()
    .withMessage(`${responseCodes.E_VAL_004}||requestorOrg`)
    .bail({ level: 'request' })
    .custom((requestorOrg, { req }) => {
      if (requestorOrg != req.orgId) {
        throw new Error(
          `${responseCodes.E_VAL_012}||${req.orgId}||${requestorOrg}||${req.params.dsAccessId}}`,
        );
      }
      return true;
    }),
  body('status')
    .exists()
    .bail()
    .withMessage(`${responseCodes.E_VAL_001}||status`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .matches(/^(cancelled)$/)
    .withMessage(`${responseCodes.E_VAL_004}||status`)
    .bail({ level: 'request' })
    .custom((status, { req }) => {
      const prevStatus = req.body.prevStatus;
      // Validate the state transition
      const isValidStateTransition = CommonUtils.isValidStateTransition(
        'model_access',
        prevStatus,
        status,
      );
      if (!isValidStateTransition) {
        throw new Error(`${responseCodes.E_VAL_002}||${prevStatus}||${status}`);
      }
      return true;
    }),
  body('prevStatus')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||prevStatus`)
    .bail({ level: 'request' })
    .notEmpty()
    .withMessage(`${responseCodes.E_VAL_004}||prevStatus`)
    .bail({ level: 'request' }),
  body('version')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||version`)
    .bail({ level: 'request' })
    .isNumeric()
    .withMessage(`${responseCodes.E_VAL_004}||version`),
  body('comments')
    .exists()
    .withMessage(`${responseCodes.E_VAL_001}||comments`)
    .isString()
    .withMessage(`${responseCodes.E_VAL_004}||comments`)
    .bail({ level: 'request' }),
];
