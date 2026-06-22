import {
  CasperServiceByJsonRPC,
  EventName,
  EventParseResult,
  EventStream,
  ExecutionResult,
} from 'casper-js-sdk';
import * as log4js from 'log4js';

import { updateEntity } from '@/codeflow/codeflow_utils';
import config from '@/config';
import { IRequestContext } from '@/codeflow/request_context';
import { IDatasetUpdate } from '@/datasets/idataset';

import { PendingDeploy } from './interfaces';
import { DeployStates } from '@/constants';
import { getPendingDeploys } from '@/datasets/get_pending_deploys';

const logger = log4js.getLogger('BRAVE.AI');

interface DeployProcessedEvent {
  DeployProcessed: {
    deploy_hash: string;
    timestamp: string;
    execution_result: ExecutionResult;
  };
}

/**
 * `DeployMonitor` monitors on chain deploy results via SSE(Server Sent Event) and
 * updates subscribed deploy status in the DB. Since it is connected to SSE endpoint
 * using only one instance - `deployMonitor` in app level is recommended.
 */
export class DeployMonitor {
  private rpc: CasperServiceByJsonRPC;
  private eventStream: EventStream;

  private pendingDeploys: PendingDeploy[];

  constructor() {
    this.rpc = new CasperServiceByJsonRPC(config.casper.nodeUrl);
    // Replace //main with /main
    const eventStreamUrl = `${config.casper.eventStreamUrl.replace(/\/+$/, '')}/main`;
    this.eventStream = new EventStream(eventStreamUrl);

    this.pendingDeploys = [];
  }

  async onStart() {
    this.pendingDeploys = await getPendingDeploys();
    // TODO: adds more pending deploys from models, context, etc.

    logger.debug(
      `[Deploy Monitor]: pending deploys: ${this.pendingDeploys.length}`,
    );

    this.eventStream.subscribe(
      EventName.DeployProcessed,
      async (event: EventParseResult<DeployProcessedEvent>) => {
        const { deploy_hash: deployHash, execution_result: executionResult } =
          event.body.DeployProcessed;
        const pendingDeploy = this.pendingDeploys.find(
          ({ hash }) => hash === deployHash,
        );

        if (pendingDeploy) {
          this.removePendingDeploy(deployHash);

          const successful = !!executionResult.Success;
          logger.debug(
            `[Deploy Monitor]: Received :${deployHash}, successful: ${successful}`,
          );

          const ctx: IRequestContext = {
            payload: {
              deployStatus: DeployStates.PROCESSED,
            } as IDatasetUpdate,
            isEncryptionRequired: false, // false should be okay
            queryOptions: {
              where: {
                deployHash,
              },
            },
          };

          await updateEntity(pendingDeploy.type, ctx);
        }
      },
    );

    this.eventStream.start();

    logger.info(`Deploy monitor is running...`);
  }

  addPendingDeploys(pendingDeploys: PendingDeploy[]) {
    logger.info(
      `[Deploy monitor]: adding ${pendingDeploys.length} pending deploys`,
      pendingDeploys,
    );

    this.pendingDeploys = this.pendingDeploys.concat(pendingDeploys);
  }

  removePendingDeploy(deployHash: string) {
    this.pendingDeploys = this.pendingDeploys.filter(
      ({ hash }) => hash !== deployHash,
    );
  }
}

export const deployMonitor = new DeployMonitor();
