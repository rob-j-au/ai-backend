import { validateRbac } from '../../src/middlewares/access_control';
describe('access_control', () => {
  describe('validateRbac', () => {
    it('should check if access is available to the role', async () => {
      expect(validateRbac('POST', '/models', 'org_operator')).toEqual(true);
      expect(validateRbac('GET', '/datasets/D-12344', 'org_operator')).toEqual(
        false,
      );
      expect(validateRbac('GET', '/datasets/DS-12344', 'org_operator')).toEqual(
        true,
      );
      expect(validateRbac('GET', '/datasets/DS-12344', 'org_admin')).toEqual(
        false,
      );
    });
  });
});
