import {
  CLPublicKey,
  CasperServiceByJsonRPC,
  DeployUtil,
  encodeBase16,
} from 'casper-js-sdk';
import * as log4js from 'log4js';

import { Entities } from '@/constants';
import { IRequestContext } from '../codeflow/request_context';
import { IDataset, IDatasetUpdate } from '../datasets/idataset';
import config from '../config';
import {
  CasperSmartContract,
  ContractAccessRequest,
  ContractAccessStatuses,
  ContractEntity,
  ContractEntityStatuses,
  ContractEntityType,
  GetAccessRequestProps,
  GetEntityProps,
} from './contract';
import { deployMonitor } from './deploy_monitor';
import { IModel, IModelUpdate } from '@/models/imodel';
import {
  IDatasetAccess,
  IDatasetAccessUpdate,
} from '@/dataset_access/idataset_access';
import { IModelAccess, IModelAccessUpdate } from '@/model_access/imodel_access';

const logger = log4js.getLogger('BRAVE.AI');

export class BlockchainService {
  rpc: CasperServiceByJsonRPC;
  contract: CasperSmartContract;

  constructor() {
    this.rpc = new CasperServiceByJsonRPC(config.casper.nodeUrl);
    this.contract = new CasperSmartContract(this.rpc);
  }

  /**
   * Signs deploy with public key using KMS plugin
   * @param deploy deploy to sign
   * @param publicKey public key to sign the deploy
   * @returns signed deploy object
   */
  private async signDeploy(
    deploy: DeployUtil.Deploy,
    publicKey: string,
  ): Promise<DeployUtil.Deploy> {
    logger.debug(
      `[BlockchainService] signDeploy :: deployHash=${encodeBase16(deploy.hash)} :: publicKey=${publicKey}`,
    );
    let signedDeploy = deploy;

    // TODO: Sign deploy using KMS service
    // const signedDeploy = await kmsService.signDeploy(deploy, publicKey);

    if (
      publicKey.toLowerCase() ===
      config.casper.privateKey.publicKey.toHex(false).toLowerCase()
    ) {
      logger.debug(
        `[BlockchainService] signDeploy: sign deploy with master key :: ${encodeBase16(deploy.hash)}`,
      );
      signedDeploy = DeployUtil.signDeploy(deploy, config.casper.privateKey);
    }

    return signedDeploy;
  }

  /**
   * Signs the deploy with provided public key by using KMS and sends the deploy to the network
   * If deploy wasn't successful, will retry with updated config like gas fee, TTL, etc.
   * @param type entity type
   * @param deploy deploy object
   * @param publicKey public key to sign deploy (will be handled by KMS)
   * @returns deploy hash
   */
  public async signAndSendDeployWithRetry(
    type: Entities,
    deploy: DeployUtil.Deploy,
    publicKey: string,
  ): Promise<string> {
    const signedDeploy = await this.signDeploy(deploy, publicKey);
    const { deploy_hash: deployHash } = await this.rpc.deploy(signedDeploy);

    deployMonitor.addPendingDeploys([{ type, hash: deployHash }]);

    // TODO: Add retry logic once it is clear which protocol (1.x or 2.0) will be used for the project

    return deployHash;
  }

  public async createDataset(ctx: IRequestContext<IDataset>): Promise<string> {
    logger.debug(`createDataset :: payload=${JSON.stringify(ctx.payload)}`);
    logger.debug(`createDataset :: bcPayload=${JSON.stringify(ctx.bcPayload)}`);
    logger.debug(`createDataset :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`createDataset :: orgId=${ctx.orgId}`);
    logger.debug(`createDataset :: encryptPayload=${ctx.isEncryptionRequired}`);

    // Validate inputs
    if (!ctx.orgPublicKey) {
      throw new Error('orgPublicKey is required');
    }

    const payload = ctx.payload;

    const deploy = this.contract.createEntity(
      {
        entityId: payload.dsId,
        entityType: ContractEntityType.Dataset,
        data: JSON.stringify(ctx.bcPayload),
        timestamp: new Date().toISOString(),
        userId: payload.createdBy,
        schemaVersion: '1.0', // TODO: Update this once type is defined
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.DATASETS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async updateDataset(
    ctx: IRequestContext<IDatasetUpdate>,
  ): Promise<string> {
    logger.debug(`updateDataset :: payload=${JSON.stringify(ctx.payload)}`);
    logger.debug(`updateDataset :: bcPayload=${JSON.stringify(ctx.bcPayload)}`);
    logger.debug(`updateDataset :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`updateDataset :: orgId=${ctx.orgId}`);
    logger.debug(`updateDataset :: encryptPayload=${ctx.isEncryptionRequired}`);

    // Validate inputs
    if (!ctx.orgPublicKey) {
      throw new Error('orgPublicKey is required');
    }

    const deploy = this.contract.updateEntity(
      {
        entityId: ctx.recordId,
        entityType: ContractEntityType.Dataset,
        data: JSON.stringify(ctx.bcPayload),
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.DATASETS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async requestDatasetAccess(
    ctx: IRequestContext<IDatasetAccess>,
  ): Promise<string> {
    logger.debug(
      `requestDatasetAccess :: payload=${JSON.stringify(ctx.payload)}`,
    );
    logger.debug(
      `requestDatasetAccess :: bcPayload=${JSON.stringify(ctx.bcPayload)}`,
    );
    logger.debug(`requestDatasetAccess :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`requestDatasetAccess :: orgId=${ctx.orgId}`);
    logger.debug(
      `requestDatasetAccess :: encryptPayload=${ctx.isEncryptionRequired}`,
    );

    const payload = ctx.payload;

    const deploy = this.contract.createAccessRequest(
      {
        accessRequestId: payload.dsAccessId,
        entityType: ContractEntityType.Dataset, // TODO: Check this
        userId: payload.requestorId,
        data: JSON.stringify(ctx.bcPayload),
        comment: JSON.stringify({
          requestor: payload.requestorComments,
          approver: payload.approverComments,
          revocation: payload.revocationComments,
          cancellation: payload.cancellationComments,
        }),
        schemaVersion: '1.0', // TODO: Update this once type is defined
        timestamp: new Date().toISOString(), // TODO: Check this
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.DATASET_ACCESS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async updateDatasetAccess(
    ctx: IRequestContext<IDatasetAccessUpdate>,
  ): Promise<string> {
    logger.debug(
      `updateDatasetAccess :: payload=${JSON.stringify(ctx.payload)}`,
    );
    logger.debug(
      `updateDatasetAccess :: bcPayload=${JSON.stringify(ctx.bcPayload)}`,
    );
    logger.debug(`updateDatasetAccess :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`updateDatasetAccess :: orgId=${ctx.orgId}`);
    logger.debug(
      `updateDatasetAccess :: encryptPayload=${ctx.isEncryptionRequired}`,
    );

    const payload = ctx.payload;

    const deploy = this.contract.updateAccessRequest(
      {
        accessRequestId: ctx.recordId,
        entityType: ContractEntityType.Dataset,
        userId: payload.updatedBy,
        status: payload.status,
        comment: JSON.stringify({
          requestor: payload.requestorComments,
          approver: payload.approverComments,
          revocation: payload.revocationComments,
          cancellation: payload.cancellationComments,
        }),
        timestamp: new Date().toISOString(), // TODO: Check this
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.DATASET_ACCESS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async createModel(ctx: IRequestContext<IModel>): Promise<string> {
    logger.debug(`createModel :: payload=${JSON.stringify(ctx.payload)}`);
    logger.debug(`createModel :: bcPayload=${JSON.stringify(ctx.bcPayload)}`);
    logger.debug(`createModel :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`createModel :: orgId=${ctx.orgId}`);
    logger.debug(`createModel :: encryptPayload=${ctx.isEncryptionRequired}`);

    const payload = ctx.payload;

    const deploy = this.contract.createEntity(
      {
        entityId: payload.modelId,
        entityType: ContractEntityType.Model,
        data: JSON.stringify(ctx.bcPayload),
        timestamp: new Date().toISOString(),
        userId: payload.createdBy,
        schemaVersion: '1.0', // TODO: Update this once type is defined
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.MODELS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async updateModel(
    ctx: IRequestContext<IModelUpdate>,
  ): Promise<string> {
    logger.debug(`updateModel :: payload=${JSON.stringify(ctx.payload)}`);
    logger.debug(`updateModel :: bcPayload=${JSON.stringify(ctx.bcPayload)}`);
    logger.debug(`updateModel :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`updateModel :: orgId=${ctx.orgId}`);
    logger.debug(`updateModel :: encryptPayload=${ctx.isEncryptionRequired}`);

    const deploy = this.contract.updateEntity(
      {
        entityId: ctx.recordId,
        entityType: ContractEntityType.Model,
        data: JSON.stringify(ctx.bcPayload),
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.MODELS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async requestModelAccess(
    ctx: IRequestContext<IModelAccess>,
  ): Promise<string> {
    logger.debug(
      `requestModelAccess :: payload=${JSON.stringify(ctx.payload)}`,
    );
    logger.debug(
      `requestModelAccess :: bcPayload=${JSON.stringify(ctx.bcPayload)}`,
    );
    logger.debug(`requestModelAccess :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`requestModelAccess :: orgId=${ctx.orgId}`);
    logger.debug(
      `requestModelAccess :: encryptPayload=${ctx.isEncryptionRequired}`,
    );

    const payload = ctx.payload;

    const deploy = this.contract.createAccessRequest(
      {
        accessRequestId: payload.modelAccessId,
        entityType: ContractEntityType.Model,
        data: JSON.stringify(ctx.bcPayload),
        comment: JSON.stringify({
          requestor: payload.requestorComments,
          approver: payload.approverComments,
          revocation: payload.revocationComments,
          cancellation: payload.cancellationComments,
        }),
        userId: payload.requestorId,
        schemaVersion: '1.0', // TODO: Update this once type is defined
        timestamp: new Date().toISOString(), // TODO: Check this
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.MODEL_ACCESS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async updateModelAccess(
    ctx: IRequestContext<IModelAccessUpdate>,
  ): Promise<string> {
    logger.debug(`updateModelAccess :: payload=${JSON.stringify(ctx.payload)}`);
    logger.debug(
      `updateModelAccess :: bcPayload=${JSON.stringify(ctx.bcPayload)}`,
    );
    logger.debug(`updateModelAccess :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`updateModelAccess :: orgId=${ctx.orgId}`);
    logger.debug(
      `updateModelAccess :: encryptPayload=${ctx.isEncryptionRequired}`,
    );

    const payload = ctx.payload;

    const deploy = this.contract.updateAccessRequest(
      {
        accessRequestId: ctx.recordId,
        entityType: ContractEntityType.Model,
        userId: payload.updatedBy,
        status: payload.status,
        comment: JSON.stringify({
          requestor: payload.requestorComments,
          approver: payload.approverComments,
          revocation: payload.revocationComments,
          cancellation: payload.cancellationComments,
        }),
        timestamp: new Date().toISOString(), // TODO: Check this
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.MODEL_ACCESS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async createModelContext(ctx: IRequestContext): Promise<string> {
    logger.debug(
      `createModelContext :: payload=${JSON.stringify(ctx.payload)}`,
    );
    logger.debug(
      `createModelContext :: bcPayload=${JSON.stringify(ctx.bcPayload)}`,
    );
    logger.debug(`createModelContext :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`createModelContext :: orgId=${ctx.orgId}`);
    logger.debug(
      `createModelContext :: encryptPayload=${ctx.isEncryptionRequired}`,
    );

    const payload = ctx.payload as IDataset;

    const deploy = this.contract.createEntity(
      {
        entityId: payload.dsId,
        entityType: ContractEntityType.ModelContext,
        data: JSON.stringify(ctx.bcPayload),
        timestamp: new Date().toISOString(),
        userId: payload.createdBy,
        schemaVersion: '1.0', // TODO: Update this once type is defined
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.CONTEXTS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  public async updateModelContext(ctx: IRequestContext): Promise<string> {
    logger.debug(
      `updateModelContext :: dataset=${JSON.stringify(ctx.payload)}`,
    );
    logger.debug(
      `updateModelContext :: dataset=${JSON.stringify(ctx.bcPayload)}`,
    );
    logger.debug(`updateModelContext :: orgPublicKey=${ctx.orgPublicKey}`);
    logger.debug(`updateModelContext :: orgId=${ctx.orgId}`);
    logger.debug(
      `updateModelContext :: encryptPayload=${ctx.isEncryptionRequired}`,
    );

    const deploy = this.contract.updateEntity(
      {
        entityId: ctx.recordId,
        entityType: ContractEntityType.ModelContext,
        data: JSON.stringify(ctx.bcPayload),
      },
      CLPublicKey.fromHex(ctx.orgPublicKey),
    );

    return this.signAndSendDeployWithRetry(
      Entities.CONTEXTS,
      deploy,
      ctx.orgPublicKey,
    );
  }

  async getEntity(props: GetEntityProps & { includeStatuses: false }): Promise<{
    entity: ContractEntity;
  }>;
  async getEntity(props: GetEntityProps): Promise<{
    entity: ContractEntity;
    status: ContractEntityStatuses;
  }>;
  async getEntity(props: GetEntityProps & { includeStatuses: true }): Promise<{
    entity: ContractEntity;
    status: ContractEntityStatuses;
  }>;
  public async getEntity(props: GetEntityProps) {
    return this.contract.getEntity(props);
  }

  async getAccessRequest(
    props: GetAccessRequestProps & {
      includeStatuses: true;
    },
  ): Promise<{
    accessRequest: ContractAccessRequest;
    status: ContractAccessStatuses;
  }>;
  async getAccessRequest(props: GetAccessRequestProps): Promise<{
    accessRequest: ContractAccessRequest;
    status: ContractAccessStatuses;
  }>;
  async getAccessRequest(
    props: GetAccessRequestProps & {
      includeStatuses: false;
    },
  ): Promise<{
    accessRequest: ContractAccessRequest;
  }>;
  /**
   * Fetches the access request from the relevant dictionary
   */
  async getAccessRequest(props: GetAccessRequestProps) {
    return this.contract.getAccessRequest(props);
  }
}

export const bcServiceInstance: BlockchainService = new BlockchainService();
