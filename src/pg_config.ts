import * as dotenv from 'dotenv';

const NODE_ENV = process.env.NODE_ENV || 'development';

dotenv.config({
  path: NODE_ENV === 'test' ? '.env.test' : '.env',
});

const pgEnableSSL: boolean = process.env.PG_ENABLE_SSL === 'true';

const pgConfig = {
  [NODE_ENV]: {
    host: process.env.PG_HOST,
    port: parseInt(process.env.PG_PORT),
    username: process.env.PG_USERNAME,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE,
    dialect: process.env.SEQ_DIALECT,
    ssl: pgEnableSSL,
    schema: process.env.PG_SCHEMA,
    dialectOptions: {
      ssl: pgEnableSSL && {
        require: true,
        rejectUnauthorized: false,
      },
    },
    pool: {
      max: parseInt(process.env.SEQ_POOL_MAX),
      min: parseInt(process.env.SEQ_POOL_MIN),
      acquire: parseInt(process.env.SEQ_POOL_ACQUIRE),
      idle: parseInt(process.env.SEQ_POOL_IDLE),
    },
  },
};

module.exports = pgConfig;
export default pgConfig;
