import { CommonUtils } from '../../src/utils/common_utils';

describe('CommonUtils', () => {
  describe('Get Unique Id', () => {
    it('should return a unique id with prefix', () => {
      const prefix = 'ID';
      const uniqueId = CommonUtils.getUniqueId(prefix);
      expect(uniqueId).toContain(prefix);
      expect(typeof uniqueId).toBe('string');
    });
  });

  describe('Create Response Body', () => {
    it('should create a response body with provided response code and data', () => {
      const responseCode = 'S_200';
      const data = [{ id: 1, name: 'Item 1' }];
      const responseBody = CommonUtils.createResponseBody(responseCode, data);
      expect(responseBody).toEqual({
        responseCode,
        data,
      });
    });
  });
});
