import * as log4js from 'log4js';
import { EntityPrefixes } from '../constants/constants';
const logger = log4js.getLogger('BRAVE.AI');
const RBAC_LIST = {
  'POST::/datasets': ['org_operator'],
  'GET::/datasets/self': ['org_operator'],
  'GET::/datasets/external': ['org_operator'],
  'GET::/datasets/external/approved': ['org_operator'],
  'GET::/datasets': ['org_operator'],
  'GET::/datasets/': ['org_operator'],
  'PUT::/datasets/': ['org_operator'],
  'POST::/datasets/access-requests': ['org_operator'],
  'GET::/datasets/access-requests/pending-on-user-org': ['org_operator'],
  'GET::/datasets/access-requests/processed-by-user-org': ['org_operator'],
  'GET::/datasets/access-requests/requested-by-user-org': ['org_operator'],
  'GET::/datasets/access-requests/': ['org_operator'],
  'GET::/datasets/access-requests/latest-request-by-requestor/': [
    'org_operator',
  ],
  'PUT::/datasets/access-requests/process/': ['org_operator'],
  'PUT::/datasets/access-requests/cancel/': ['org_operator'],
  'POST::/models': ['org_operator'],
  'GET::/models/self': ['org_operator'],
  'GET::/models/external': ['org_operator'],
  'GET::/models/': ['org_operator'],
  'PUT::/models/': ['org_operator'],
  'POST::/models/access-requests': ['org_operator'],
  'GET::/models/access-requests/pending-on-user-org': ['org_operator'],
  'GET::/models/access-requests/processed-by-user-org': ['org_operator'],
  'GET::/models/access-requests/requested-by-user-org': ['org_operator'],
  'GET::/models/access-requests/latest-request-by-requestor/': ['org_operator'],
  'GET::/models/access-requests/': ['org_operator'],
  'PUT::/models/access-requests/process/': ['org_operator'],
  'PUT::/models/access-requests/cancel/': ['org_operator'],
};
const JOIN_DELIMITER = '::';

/**
 * Validates whether the method and path are accessible for the given role.
 * @param method Request Method type
 * @param path Request API path
 * @param role User role
 * @returns True, if the role has access to method and path. False, otherwise
 */
export const validateRbac = (method: string, path: string, role: string) => {
  const pathWOId = getPathWOId(path);
  logger.debug('path w/o id = ', pathWOId);
  const key = method + JOIN_DELIMITER + pathWOId;
  if (key in RBAC_LIST) {
    logger.debug(`validateRbac: key = ${key}`);
    return RBAC_LIST[key].includes(role);
  }
  return false;
};

const getPathWOId = (path: string) => {
  const pathSlices = path.split('/');
  const lastSlice = pathSlices[pathSlices.length - 1];
  let pathWOId = path;
  if (lastSlice.includes('-')) {
    const prefix = lastSlice.substring(0, lastSlice.indexOf('-'));
    const prefixes = Object.entries(EntityPrefixes);
    logger.debug('getPathWOId:: prefix ', prefix);
    const hasId = prefixes.some(([, value]) => value === prefix);
    if (hasId) {
      pathWOId = path.substring(0, path.lastIndexOf('/') + 1);
    }
  }
  logger.debug(`Path w/o id = ${pathWOId} `);
  return pathWOId;
};
