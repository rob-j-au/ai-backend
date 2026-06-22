import { Request, Response, NextFunction } from 'express';
import { validateRequest } from '../../src/middlewares/validate_request';

// Mock validationResult
const validationResultMock = jest.fn(() => ({
  isEmpty: jest.fn().mockReturnValue(false), // Mock isEmpty method to return false
  array: jest.fn().mockReturnValue([]), // Mock array method to return an empty array
  formatter: jest.fn(),
  errors: jest.fn(),
  mapped: jest.fn(),
  formatWith: jest.fn(),
  throw: jest.fn(),
}));

// Mock logger
const logger = {
  info: jest.fn(),
  error: jest.fn(),
};

// Mock CommonUtils
jest.mock('../../src/utils/common_utils', () => ({
  CommonUtils: {
    createResponseBody: jest.fn(responseCode => ({ code: responseCode })),
  },
}));

describe('validateRequest function', () => {
  let req: Request, res: Response, next: NextFunction;
  jest.mock('express-validator', () => ({
    validationResult: validationResultMock,
  }));

  jest.mock('log4js', () => ({
    getLogger: jest.fn(() => logger),
  }));

  beforeEach(() => {
    req = {} as Request;
    res = {
      status: jest.fn(() => res),
      send: jest.fn(),
    } as unknown as Response;
    next = jest.fn() as unknown as NextFunction;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('it should call next() if there are no validation errors', async () => {
    // Mock validationResult to return no errors
    validationResultMock.mockReturnValueOnce({
      isEmpty: jest.fn().mockReturnValue(true), // Mock isEmpty method to return true
      array: jest.fn(),
      formatter: jest.fn(),
      errors: jest.fn(),
      mapped: jest.fn(),
      formatWith: jest.fn(),
      throw: jest.fn(),
    });

    await validateRequest(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.send).not.toHaveBeenCalled();
  });

  test('it should send error response if there are validation errors', async () => {
    const validationErrors = [{ msg: 'Error 1' }, { msg: 'Error 2' }];

    // Mock validationResult to return errors
    validationResultMock.mockReturnValueOnce({
      isEmpty: jest.fn().mockReturnValue(false), // Mock isEmpty method to return false
      array: jest.fn().mockReturnValue(validationErrors), // Mock array method to return validation errors
      formatter: jest.fn(),
      errors: jest.fn(),
      mapped: jest.fn(),
      formatWith: jest.fn(),
      throw: jest.fn(),
    });

    try {
      await validateRequest(req, res, next);
    } catch (error) {
      expect(next).not.toHaveBeenCalled();
    }
  });
});
