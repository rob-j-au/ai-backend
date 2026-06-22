import * as http from 'http';
import { RepositoryHelper, Log4jsHelper } from './helpers';
import * as log4js from 'log4js';
import app from './app';
import config from './config';
import { deployMonitor } from './casper/deploy_monitor';

export class BraveAIServer {
  public static logger = log4js.getLogger('BRAVE.AI');
  public static async initializeConfigs() {
    await RepositoryHelper.initRepositories();
    Log4jsHelper.initializeLog4JSLoggerConfig();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public static async startServer(app: any) {
    await BraveAIServer.initializeConfigs();
    const server = http.createServer(app);
    const port = parseInt(config.appPort as string);

    server.listen(port, async () => {
      BraveAIServer.logger.info(
        `BRAVE.AI API Server listening on port ${port}`,
      );

      await deployMonitor.onStart();
    });
  }
}

BraveAIServer.startServer(app);
