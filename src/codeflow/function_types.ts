import { IDeployEntity, IEntity, IRequestContext } from './request_context';
import { UpdateOptions } from 'sequelize/types';

export type CreateMapFunction = (payload: IEntity) => Promise<IEntity>;
export type UpdateMapFunction = (
  payload: IEntity | IDeployEntity,
  queryOptions: UpdateOptions,
) => Promise<[affectedCount: number]>;
export type BcMapFunction = (ctx: IRequestContext) => Promise<string>;
//TODO: Once Blockchain payload is defined, replace the unknown with appropriate types.
export type PipelineFunction = (
  type: string,
  ctx: IRequestContext,
) => Promise<string | void | unknown>;
export type ValidationFunction = (updateResult: [number, IEntity[]]) => void;
