import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import {
  responseCodes,
  httpStatusCodes,
  responseCodeToHttpStatusMapping,
} from '../constants/constants';
import { CommonUtils } from '../utils/common_utils';
import * as log4js from 'log4js';
import { validateRbac } from './access_control';
import { JwtPayload } from 'jsonwebtoken';
import { CustomError } from '../errors/custom_error';
import config from '../config';
const logger = log4js.getLogger('BRAVE.AI');

// Middleware function to validate the authorization header and update the request object with user details
export const validateHeaderAndUpdateRequest = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (req.headers.authorization) {
      const token = req.headers.authorization.split(' ')[1];
      if (!token) {
        logger.error(
          `validateHeaderAndUpdateRequest :: Validate Header: ${responseCodeToHttpStatusMapping.E_AUTHZ_001.message}`,
        );
        const responseObj = CommonUtils.createResponseBody(
          responseCodes.E_AUTHZ_001,
          [],
        );
        return res.status(httpStatusCodes.HTTP_UNAUTHORIZED).send(responseObj);
      }
      // Verify the token using the JWT secret
      const decodedToken = jwt.verify(token, config.jwtSecret) as JwtPayload;

      if (decodedToken.roleId) {
        if (!validateRbac(req.method, req.path, decodedToken.roleId)) {
          logger.error(
            `validateHeaderAndUpdateRequest(rbac) :: ${responseCodeToHttpStatusMapping.E_RBAC_001.message} RBAC failed for ${req.method}:${req.path}:${decodedToken.roleId}. Error code is ${responseCodes.E_RBAC_001}`,
          );
          const responseObj = CommonUtils.createResponseBody(
            responseCodes.E_RBAC_001,
            [],
          );
          return res
            .status(httpStatusCodes.HTTP_UNAUTHORIZED)
            .send(responseObj);
        }
      }
      if (decodedToken.userId && decodedToken.orgId && decodedToken.roleId) {
        req.userId = decodedToken.userId;
        req.orgId = decodedToken.orgId;
        req.email = decodedToken.email;
        req.roleId = decodedToken.roleId;
        next();
      } else {
        let errorMessage = '';
        if (!decodedToken.userId) {
          errorMessage = 'userId';
        }
        if (!decodedToken.orgId) {
          errorMessage += errorMessage == '' ? 'orgId' : ', orgId';
        }
        if (!decodedToken.roleId) {
          errorMessage += errorMessage == '' ? 'roleId' : ', roleId';
        }
        logger.error(
          `validateHeaderAndUpdateRequest :: ${responseCodeToHttpStatusMapping.E_AUTHZ_003.message} : ${errorMessage}. Error code is ${responseCodes.E_AUTHZ_003}`,
        );
        const responseObj = CommonUtils.createResponseBody(
          responseCodes.E_AUTHZ_003,
          [],
        );
        return res.status(httpStatusCodes.HTTP_UNAUTHORIZED).send(responseObj);
      }
    } else {
      throw new CustomError(
        responseCodes.E_AUTHZ_001,
        responseCodeToHttpStatusMapping.E_AUTHZ_001.message,
      );
    }
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : 'Unknown error occurred.';
    logger.error(`validateHeaderAndUpdateRequest :: ${errorMessage}`);
    let errCode: string;
    switch (err.name) {
      case 'JsonWebTokenError':
        errCode = responseCodes.E_AUTHZ_003;
        break;
      case 'TokenExpiredError':
        errCode = responseCodes.E_AUTHZ_002;
        break;
      case 'NoHeader':
        errCode = responseCodes.E_AUTHZ_001;
        break;
      default:
        errCode = responseCodes.E_AUTHZ_001;
    }
    const responseObj = CommonUtils.createResponseBody(errCode, []);
    return res.status(httpStatusCodes.HTTP_UNAUTHORIZED).send(responseObj);
  }
};
