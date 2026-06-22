import { RequestContextAttributes } from './request_context';
import {
  createEntity,
  updateDeployHash,
  updateEntity,
  validateUpdateEntity,
} from './codeflow_utils';
import {
  constructBlockchainPayload,
  createBlockchainEntity,
  updateBlockchainEntity,
  getPublicKey,
} from './bc_codeflow_utils';
import { PipelineFunction, ValidationFunction } from './function_types';

export enum FlowType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
}

type Operation = {
  method: PipelineFunction;
  outputParameter: string;
  validation?: ValidationFunction;
};

export const pipelines: { [key: string]: Operation[] } = {
  [FlowType.CREATE]: [
    { method: createEntity, outputParameter: '' },
    {
      method: getPublicKey,
      outputParameter: RequestContextAttributes.ORG_PUBLIC_KEY,
    },
    {
      method: constructBlockchainPayload,
      outputParameter: RequestContextAttributes.BC_PAYLOAD,
    },
    {
      method: createBlockchainEntity,
      outputParameter: RequestContextAttributes.DEPLOY_HASH,
    },
    { method: updateDeployHash, outputParameter: '' },
  ],
  [FlowType.UPDATE]: [
    {
      method: updateEntity,
      outputParameter: '',
      validation: validateUpdateEntity,
    },
    {
      method: getPublicKey,
      outputParameter: RequestContextAttributes.ORG_PUBLIC_KEY,
    },
    {
      method: constructBlockchainPayload,
      outputParameter: RequestContextAttributes.BC_PAYLOAD,
    },
    {
      method: updateBlockchainEntity,
      outputParameter: RequestContextAttributes.DEPLOY_HASH,
    },
    { method: updateDeployHash, outputParameter: '' },
  ],
};
