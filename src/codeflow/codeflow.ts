import { IRequestContext, IEntity } from './request_context';
import { pipelines } from './pipelines';
import * as log4js from 'log4js';

const logger = log4js.getLogger('BRAVE.AI');

interface CodeFlow {
  flowType: string;
  transition(type: string, context: IRequestContext): Promise<void>;
}

export class EntityCodeFlow implements CodeFlow {
  flowType: string;

  constructor(flowType: string) {
    this.flowType = flowType;
  }

  async transition(entityType: string, ctx: IRequestContext) {
    logger.info(`transition ${entityType}`);

    try {
      // Call async pipe functions based on flow type
      const pipes = pipelines[this.flowType];
      for (const { method, outputParameter, validation } of pipes) {
        // Call the pipe function with input and current response
        const response = await method(entityType, ctx);

        if (validation !== undefined) {
          //TODO: Review after end-to-end codeflows are completed. If required, change the type to an alias.
          validation(response as [number, IEntity[]]);
        }

        logger.debug(
          `EntityCodeFlow#transition :: pipe ${method.name} response ${response}`,
        );
        if (outputParameter.length !== 0) {
          logger.debug(
            `EntityCodeFlow#transition ::  outputParameter ${outputParameter}`,
          );
          ctx[outputParameter] = response;
        }
      }
    } catch (error) {
      logger.error(`Codeflow#transition. Error: ${error.message}`);
      throw error;
    }
  }
}
