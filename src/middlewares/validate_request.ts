import { validationResult } from 'express-validator';
import {
  responseCodes,
  responseCodeToHttpStatusMapping,
} from '../constants/constants';
import { Request } from 'express';
import { CommonUtils } from '../utils/common_utils';

import * as log4js from 'log4js';
const logger = log4js.getLogger('BRAVE.AI');

export const validateRequest = async (req: Request, res, next: () => void) => {
  logger.debug(`validateRequest :: validation started.`);
  const validationErrors = validationResult(req);

  if (!validationErrors.isEmpty()) {
    const errorMessages = validationErrors.array().map(error => error.msg);
    // Send each error message one by one
    for (const errorMessage of errorMessages) {
      const replacementTexts = errorMessage.split('||');
      const responseCode = responseCodes[replacementTexts[0]];

      const responseDetails = responseCodeToHttpStatusMapping[responseCode];
      let errMsg = responseDetails.message;

      // Replace numbered placeholders in the message using a regular expression
      errMsg = errMsg.replace(
        /\$(\d+)/g,
        (match: string, index: string): string => {
          const numIndex = parseInt(index);
          return replacementTexts[numIndex] || '';
        },
      );

      const statusCode = responseDetails.status_code;
      const errorResponse = CommonUtils.createResponseBody(responseCode, []);
      logger.error(
        `validateRequest :: Validation Failed with responseCode ${responseCode}. Error message: ${errMsg}`,
      );
      res.status(statusCode).send(errorResponse);
      break;
    }
    return;
  } else {
    next();
  }
};
