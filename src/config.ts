import { Keys } from 'casper-js-sdk';
import * as dotenv from 'dotenv';

const NODE_ENV = process.env.NODE_ENV || 'development';

dotenv.config({
  path: NODE_ENV === 'test' ? '.env.test' : '.env',
  override: false,
});

const config = {
  jwtSecret: process.env.JWT_SECRET,
  loggerLevel: process.env.LOGGER_LEVEL,
  appHost: process.env.APP_HOST,
  appPort: process.env.APP_PORT,
  nodeEnv: process.env.NODE_ENV as 'development' | 'production' | 'test',
  casper: {
    nodeUrl: process.env.CASPER_NODE_URL,
    eventStreamUrl: process.env.CASPER_EVENTSTREAM_URL,
    chainName: process.env.CASPER_CHAIN_NAME,
    privateKey: process.env.CASPER_PRIVATE_KEY
      ? Keys.getKeysFromHexPrivKey(
          process.env.CASPER_PRIVATE_KEY,
          Keys.SignatureAlgorithm[process.env.CASPER_KEY_VARIANT],
        )
      : undefined,
    contractHash: process.env.CASPER_CONTRACT_HASH,
  },
};
export default config;
