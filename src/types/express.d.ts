import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
    orgId?: string;
    email?: string;
    roleId?: string;
  }
}
