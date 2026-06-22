import { Sequelize, Dialect } from 'sequelize';
import pgConfig from '../pg_config';

const NODE_ENV = process.env.NODE_ENV || 'development';
const dbConfig = pgConfig[NODE_ENV];

const seqConnection: Sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect as Dialect,
    ssl: dbConfig.ssl,
    dialectOptions: {
      ssl: dbConfig.ssl && {
        require: true,
        rejectUnauthorized: false,
      },
    },
    pool: {
      max: dbConfig.pool.max,
      min: dbConfig.pool.min,
      acquire: dbConfig.pool.acquire,
      idle: dbConfig.pool.idle,
    },
  },
);

export default seqConnection;
