import {
  DeployUtil,
  RuntimeArgs,
  decodeBase16,
  CLValueBuilder,
  CLPublicKey,
  Keys,
  CasperServiceByJsonRPC,
  CLString,
  CLList,
} from 'casper-js-sdk';
import { Entities } from '@/constants';

import config from '../config';

export enum ContractEntityType {
  Dataset = 'dataset',
  Model = 'model',
  ModelContext = 'model_context',
}

export const castEntities2ContractEntityType = (
  entities: Entities,
): ContractEntityType => {
  switch (entities) {
    case Entities.DATASETS:
      return ContractEntityType.Dataset;
    case Entities.MODELS:
      return ContractEntityType.Model;
    case Entities.CONTEXTS:
      return ContractEntityType.ModelContext;
    default:
      throw new Error(`Unknown entity: ${entities}`);
  }
};

/**
 * JS client to construct deploy to send the Casper network.
 * All methods return the signed deploy instance and should be sent via
 * rpc including retry mechanism/deploy monitor etc.
 */
export class CasperSmartContract {
  /** contract hash without prefix */
  contractHashHex: string;

  chainName: string;

  private readonly rpc: CasperServiceByJsonRPC;

  CREATE_ENTITY_PAYMENT_AMOUNT = '10000000000';
  UPDATE_ENTITY_PAYMENT_AMOUNT = '10000000000';
  DEPRECATE_ENTITY_PAYMENT_AMOUNT = '10000000000';
  ARCHIVE_ENTITY_PAYMENT_AMOUNT = '10000000000';
  CREATE_ACCESS_REQUEST_PAYMENT_AMOUNT = '10000000000';
  UPDATE_ACCESS_REQUEST_PAYMENT_AMOUNT = '10000000000';
  ADD_ACCESS_PAYMENT_AMOUNT = '10000000000';

  constructor(rpc: CasperServiceByJsonRPC) {
    const contractHash = config.casper.contractHash;
    this.contractHashHex = contractHash.startsWith('hash-')
      ? contractHash.slice(5)
      : contractHash;
    this.chainName = config.casper.chainName;

    this.rpc = rpc;
  }

  /**
   * stores the metadata for an entity within the Entities dictionary
   * under the organization's account storage
   * @param props CreateEntityProps
   */
  createEntity(
    props: CreateEntityProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      entity_id: CLValueBuilder.string(props.entityId),
      entity_type: CLValueBuilder.string(props.entityType),
      schema_version: CLValueBuilder.string(props.schemaVersion),
      data: CLValueBuilder.string(props.data),
      timestamp: CLValueBuilder.string(props.timestamp),
      user_id: CLValueBuilder.string(props.userId),
    });

    return this.callEntrypoint(
      'create_entity',
      args,
      sender,
      this.CREATE_ENTITY_PAYMENT_AMOUNT,
      keys,
    );
  }

  /**
   * Updates a subset of the metadata for an entity within the Entitites dictionary
   * under the organization's account storage
   * @param props UpdateEntityProps
   */
  updateEntity(
    props: UpdateEntityProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      entity_type: CLValueBuilder.string(props.entityType),
      entity_id: CLValueBuilder.string(props.entityId),
      data: CLValueBuilder.string(props.data),
    });

    return this.callEntrypoint(
      'update_entity',
      args,
      sender,
      this.UPDATE_ENTITY_PAYMENT_AMOUNT,
      keys,
    );
  }

  /**
   * Deprecates an entity within the Entities dictionary
   * @param props DeprecateEntityProps
   */
  deprecateEntity(
    props: DeprecateEntityProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      entity_id: CLValueBuilder.string(props.entityId),
      timestamp: CLValueBuilder.string(props.timestamp),
      user_id: CLValueBuilder.string(props.userId),
    });

    return this.callEntrypoint(
      'deprecate_entity',
      args,
      sender,
      this.DEPRECATE_ENTITY_PAYMENT_AMOUNT,
      keys,
    );
  }

  /**
   * Archives an entity within the Entities dictionary
   * @param props ArchiveEntityProps
   */
  archiveEntity(
    props: ArchiveEntityProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      entity_id: CLValueBuilder.string(props.entityId),
      timestamp: CLValueBuilder.string(props.timestamp),
      user_id: CLValueBuilder.string(props.userId),
    });

    return this.callEntrypoint(
      'archive_entity',
      args,
      sender,
      this.ARCHIVE_ENTITY_PAYMENT_AMOUNT,
      keys,
    );
  }

  /**
   * creates a new entry in the access_request_statuses
   * dictionary, under the account storage for the organization
   * that owns the corresponding entity, for the specified
   * access_request
   * @param props CreateAccessRequestProps
   * @param sender
   * @param keys
   * @returns deploy object
   */
  createAccessRequest(
    props: CreateAccessRequestProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      access_request_id: CLValueBuilder.string(props.accessRequestId),
      entity_type: CLValueBuilder.string(props.entityType),
      schema_version: CLValueBuilder.string(props.schemaVersion),
      user_id: CLValueBuilder.string(props.userId),
      data: CLValueBuilder.string(props.data),
      timestamp: CLValueBuilder.string(props.timestamp),
    });
    if (props.comment) {
      args.insert('comment', CLValueBuilder.string(props.comment));
    }

    return this.callEntrypoint(
      'create_access_request',
      args,
      sender,
      this.CREATE_ACCESS_REQUEST_PAYMENT_AMOUNT,
      keys,
    );
  }

  /**
   * Update access request status
   * @param props
   * @param sender
   * @param keys
   * @returns
   */
  updateAccessRequest(
    props: UpdateAccessRequestProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      access_request_id: CLValueBuilder.string(props.accessRequestId),
      entity_type: CLValueBuilder.string(props.entityType),
      user_id: CLValueBuilder.string(props.userId),
      status: CLValueBuilder.string(props.status),
      comment: CLValueBuilder.string(props.comment),
      timestamp: CLValueBuilder.string(props.timestamp),
    });
    if (props.comment) {
      args.insert('comment', CLValueBuilder.string(props.comment));
    }

    return this.callEntrypoint(
      'update_access_request',
      args,
      sender,
      this.UPDATE_ACCESS_REQUEST_PAYMENT_AMOUNT,
      keys,
    );
  }

  /**
   * Add array of users to the access list
   * @param props
   * @param sender
   * @param keys
   * @returns deploy object
   */
  addAccess(
    props: AddAccessProps,
    sender: CLPublicKey,
    keys: Keys.AsymmetricKey[] = [],
  ) {
    const args = RuntimeArgs.fromMap({
      users: CLValueBuilder.list(
        props.users.map(user => CLValueBuilder.byteArray(decodeBase16(user))),
      ),
    });

    return this.callEntrypoint(
      'add_access',
      args,
      sender,
      this.ADD_ACCESS_PAYMENT_AMOUNT,
      keys,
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
  /**
   * Fetches the entity from the relevant dictionary
   */
  async getEntity({
    includeStatuses = true,
    ...props
  }: GetEntityProps): Promise<{
    entity: ContractEntity;
    status?: ContractEntityStatuses;
  }> {
    const rawEntity = await this.queryDictionary<[CLString, CLString]>(
      props.entityType,
      props.entityId,
    );

    const entity: ContractEntity = {
      schemaVersion: rawEntity[0].data,
      data: rawEntity[1].data,
    };

    let result: { entity: ContractEntity; status?: ContractEntityStatuses } = {
      entity,
    };

    if (includeStatuses) {
      const rawStatus = await this.queryDictionary<
        [CLString, CLList<CLString>]
      >('statuses', props.entityId);
      const status: ContractEntityStatuses = {
        schemaVersion: rawStatus[0].data,
        data: rawStatus[1].data.map(d => d.data),
      };

      result = { ...result, status };
    }

    return result;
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
  async getAccessRequest({
    includeStatuses = true,
    ...props
  }: GetAccessRequestProps): Promise<{
    accessRequest: ContractAccessRequest;
    status?: ContractAccessStatuses;
  }> {
    const rawAccessRequest = await this.queryDictionary<[CLString, CLString]>(
      `${props.entityType}_access_request`,
      props.accessRequestId,
    );

    const accessRequest: ContractAccessRequest = {
      schemaVersion: rawAccessRequest[0].data,
      data: rawAccessRequest[1].data,
    };

    let result: {
      accessRequest: ContractAccessRequest;
      status?: ContractAccessStatuses;
    } = {
      accessRequest,
    };

    if (includeStatuses) {
      const rawStatus = await this.queryDictionary<
        [CLString, CLList<CLString>]
      >(`${props.entityType}_access_request_status`, props.accessRequestId);
      const status: ContractAccessStatuses = {
        schemaVersion: rawStatus[0].data,
        data: rawStatus[1].data.map(d => d.data),
      };

      result = { ...result, status };
    }

    return result;
  }

  private callEntrypoint(
    entryPoint: string,
    args: RuntimeArgs,
    sender: CLPublicKey,
    paymentAmount: string,
    keys: Keys.AsymmetricKey[] = [],
  ): DeployUtil.Deploy {
    const deploy = DeployUtil.makeDeploy(
      new DeployUtil.DeployParams(sender, this.chainName, 1),
      DeployUtil.ExecutableDeployItem.newStoredContractByHash(
        decodeBase16(this.contractHashHex),
        entryPoint,
        args,
      ),
      DeployUtil.standardPayment(paymentAmount),
    );
    const signedDeploy = deploy.sign(keys);

    return signedDeploy;
  }

  private async queryDictionary<T>(
    dictName: string,
    dictKey: string,
  ): Promise<T> {
    const stateRootHashToUse = await this.rpc.getStateRootHash();

    const storedValue = await this.rpc.getDictionaryItemByName(
      stateRootHashToUse,
      `hash-${this.contractHashHex}`, // requires prefix
      dictName,
      dictKey,
    );

    if (storedValue && storedValue.CLValue?.isCLValue) {
      return storedValue.CLValue.data;
    } else {
      throw Error('Invalid stored value');
    }
  }
}

export interface CreateEntityProps {
  /** off-chain database identifier */
  entityId: string;
  /** Either dataset, model, or model_context */
  entityType: ContractEntityType;
  /** Defines the structure of the data parameter */
  schemaVersion: string;
  /** The metadata for the entity, as a JSON object */
  data: string;
  /** The date this was updated in the off-chain database */
  timestamp: string;
  /** off-chain database identifier for the user who performed the update */
  userId: string;
}

export interface UpdateEntityProps {
  /** off-chain database identifier */
  entityId: string;
  /** Either dataset, model, or model_context */
  entityType: ContractEntityType;
  /** The metadata for the entity, as a JSON object */
  data: string;
}

export interface DeprecateEntityProps {
  /** off-chain database identifier */
  entityId: string;
  /** The date this was updated in the off-chain database */
  timestamp: string;
  /** off-chain database identifier for the user who performed the update */
  userId: string;
}

export interface ArchiveEntityProps {
  /** off-chain database identifier */
  entityId: string;
  /** The date this was updated in the off-chain database */
  timestamp: string;
  /** off-chain database identifier for the user who performed the update */
  userId: string;
}

export interface CreateAccessRequestProps {
  /** off-chain database identifier */
  accessRequestId: string;
  /** Either dataset, model, or model_context */
  entityType: ContractEntityType;
  /** Defines the structure of the data parameter */
  schemaVersion: string;
  /** The metadata for the access request, as a JSON object */
  data: string;
  /** off-chain database identifier */
  userId: string;
  comment?: string;
  /** The date this was updated in the off-chain database */
  timestamp: string;
}

export interface UpdateAccessRequestProps {
  accessRequestId: string;
  entityType: ContractEntityType;
  userId: string;
  status: string;
  comment?: string;
  timestamp: string;
}

export interface GetEntityProps {
  entityId: string;
  entityType: ContractEntityType;
  /** @default true */
  includeStatuses?: boolean;
}

export interface GetAccessRequestProps {
  accessRequestId: string;
  entityType: ContractEntityType;
  /** @default true */
  includeStatuses?: boolean;
}

export interface AddAccessProps {
  /** account hash (not prefixed) array */
  users: string[];
}

export interface ContractData<T> {
  schemaVersion: string;
  data: T;
}

export type ContractEntity = ContractData<string>;
export type ContractAccessRequest = ContractData<string>;
export type ContractEntityStatuses = ContractData<string[]>;
export type ContractAccessStatuses = ContractData<string[]>;
