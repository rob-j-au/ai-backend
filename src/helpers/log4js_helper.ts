import * as log4js from 'log4js';
import config from '../config';

export class Log4jsHelper {
  public static initializeLog4JSLoggerConfig() {
    log4js.configure({
      appenders: {
        out: { type: 'console' },
      },
      categories: {
        default: {
          appenders: ['out'],
          level: 'debug',
        },
        'BRAVE.AI': {
          appenders: ['out'],
          level: config.loggerLevel,
        },
      },
    });
  }
}
