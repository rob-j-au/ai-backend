import * as express from 'express';
import { ModelController } from './model_controller';
import { ModelService } from './model_service';
import { validateRequest } from '../middlewares/validate_request';
import { ModelSchema, ModelUpdateSchema } from '../middlewares/schema';
import { validateHeaderAndUpdateRequest } from '../middlewares/auth';

const ModelRouter = express.Router();
const modelService = new ModelService();
const modelController: ModelController = new ModelController(modelService);

/**
 * @swagger
 * /models:
 *   post:
 *     summary: Create a new model
 *     tags: [Models]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               modelName:
 *                 type: string
 *                 example: meta-llama/Llama-2-7b
 *               modelDescription:
 *                 type: string
 *                 example: Meta developed and publicly released the Llama 2 family of large language models (LLMs), a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters.
 *               modelPromoText:
 *                 type: string
 *                 example: Llama 2 is a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters. This is the repository for the 7B pretrained model.
 *               modelCardUrl:
 *                 type: string
 *                 example: https://huggingface.co/meta-llama/Llama-2-7b
 *               modelVisibility:
 *                 type: string
 *                 example: protected
 *               governancePlatform:
 *                 type: string
 *                 example: x.gov
 *               status:
 *                 type: string
 *                 example: draft
 *               piiFree:
 *                 type: string
 *                 example: no
 *               hapFree:
 *                 type: string
 *                 example: no
 *               biasFree:
 *                 type: string
 *                 example: no
 *               copyrightFree:
 *                 type: string
 *                 example: no
 *             required:
 *               - modelName
 *               - status
 *               - modelVisibility
 *     responses:
 *       201:
 *         description: Dataset created successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
ModelRouter.post(
  '/models',
  validateHeaderAndUpdateRequest,
  ModelSchema,
  validateRequest,
  modelController.createModel,
);

/**
 * @swagger
 * /models/external:
 *   get:
 *     summary: Get all external Models for logged in user's org
 *     tags: [Models]
 *     responses:
 *       200:
 *         description: List of models
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelId:
 *                     type: string
 *                     example: M-124343443433
 *                   modelName:
 *                     type: string
 *                     example: meta-llama/Llama-2-7b
 *                   modelDescription:
 *                     type: string
 *                     example: Meta developed and publicly released the Llama 2 family of large language models (LLMs), a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters.
 *                   modelPromoText:
 *                     type: string
 *                     example: Llama 2 is a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters. This is the repository for the 7B pretrained model.
 *                   modelCardUrl:
 *                     type: string
 *                     example: https://huggingface.co/meta-llama/Llama-2-7b
 *                   modelVisibility:
 *                     type: string
 *                     example: protected
 *                   governancePlatform:
 *                     type: string
 *                     example: watsonx.governance
 *                   modelTags:
 *                     type: array
 *                     items:
 *                       type: string
 *                       example: Summarization
 *                   modelCustomAttrs:
 *                     type: array
 *                     items:
 *                        type: object
 *                        properties:
 *                          key:
 *                            type: string
 *                          value:
 *                            type: string
 *                     example:
 *                       - key: Model class
 *                         value: Foundation Model
 *                       - key: Model Provider
 *                         value: Meta
 *                   status:
 *                     type: string
 *                     example: draft
 *                   deployHash:
 *                     type: string
 *                     example: 1134bf86e25f80a8b81709c1ed5ddecbf79d9b9f2a78973c0e3233d8d1022ca8
 *                   deployStatus:
 *                     type: string
 *                     example: unprocessed
 *                   createdTimestamp:
 *                     type: string
 *                     example: 2024-03-19T10:29:59.415Z
 *                   updatedTimestamp:
 *                     type: string
 *                     example: 2024-03-19T10:29:59.417Z
 *       500:
 *         description: Internal server error
 */
ModelRouter.get(
  '/models/external',
  validateHeaderAndUpdateRequest,
  modelController.getAllExternalModels,
);

/**
 * @swagger
 * /models/self:
 *   get:
 *     summary: Get all Models logged in user's org
 *     tags: [Models]
 *     responses:
 *       200:
 *         description: List of models
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelId:
 *                     type: string
 *                     example: M-124343443433
 *                   modelName:
 *                     type: string
 *                     example: meta-llama/Llama-2-7b
 *                   modelDescription:
 *                     type: string
 *                     example: Meta developed and publicly released the Llama 2 family of large language models (LLMs), a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters.
 *                   modelPromoText:
 *                     type: string
 *                     example: Llama 2 is a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters. This is the repository for the 7B pretrained model.
 *                   modelCardUrl:
 *                     type: string
 *                     example: https://huggingface.co/meta-llama/Llama-2-7b
 *                   modelVisibility:
 *                     type: string
 *                     example: protected
 *                   governancePlatform:
 *                     type: string
 *                     example: watsonx.governance
 *                   modelTags:
 *                     type: array
 *                     items:
 *                       type: string
 *                       example: Summarization
 *                   modelCustomAttrs:
 *                     type: array
 *                     items:
 *                        type: object
 *                        properties:
 *                          key:
 *                            type: string
 *                          value:
 *                            type: string
 *                     example:
 *                       - key: Model class
 *                         value: Foundation Model
 *                       - key: Model Provider
 *                         value: Meta
 *                   status:
 *                     type: string
 *                     example: draft
 *                   deployHash:
 *                     type: string
 *                     example: 1134bf86e25f80a8b81709c1ed5ddecbf79d9b9f2a78973c0e3233d8d1022ca8
 *                   deployStatus:
 *                     type: string
 *                     example: unprocessed
 *                   createdTimestamp:
 *                     type: string
 *                     example: 2024-03-19T10:29:59.415Z
 *                   updatedTimestamp:
 *                     type: string
 *                     example: 2024-03-19T10:29:59.417Z
 *       500:
 *         description: Internal server error
 */
ModelRouter.get(
  '/models/self',
  validateHeaderAndUpdateRequest,
  modelController.getMyModels,
);

/**
 * @swagger
 * /models/{id}:
 *   get:
 *     summary: Get a Model by ID
 *     tags: [Models]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the model to retrieve
 *         schema:
 *           type: string
 *           example: M-8971bc23
 *     responses:
 *       200:
 *         description: Details of the model
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 modelId:
 *                   type: string
 *                   example: M-124343443433
 *                 modelName:
 *                   type: string
 *                   example: meta-llama/Llama-2-7b
 *                 modelDescription:
 *                   type: string
 *                   example: Meta developed and publicly released the Llama 2 family of large language models (LLMs), a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters.
 *                 modelPromoText:
 *                   type: string
 *                   example: Llama 2 is a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters. This is the repository for the 7B pretrained model.
 *                 modelCardUrl:
 *                   type: string
 *                   example: https://huggingface.co/meta-llama/Llama-2-7b
 *                 modelVisibility:
 *                   type: string
 *                   example: protected
 *                 governancePlatform:
 *                   type: string
 *                   example: watsonx.governance
 *                 modelTags:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: Summarization
 *                 modelCustomAttrs:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       key:
 *                         type: string
 *                       value:
 *                         type: string
 *                   example:
 *                     - key: Model class
 *                       value: Foundation Model
 *                     - key: Model Provider
 *                       value: Meta
 *                 status:
 *                   type: string
 *                   example: draft
 *                 deployHash:
 *                   type: string
 *                   example: 1134bf86e25f80a8b81709c1ed5ddecbf79d9b9f2a78973c0e3233d8d1022ca8
 *                 deployStatus:
 *                   type: string
 *                   example: unprocessed
 *                 createdTimestamp:
 *                   type: string
 *                   example: 2024-03-19T10:29:59.415Z
 *                 updatedTimestamp:
 *                   type: string
 *                   example: 2024-03-19T10:29:59.417Z
 *       404:
 *         description: Dataset not found
 *       500:
 *         description: Internal server error
 */
ModelRouter.get(
  '/models/:id',
  validateHeaderAndUpdateRequest,
  modelController.getModelById,
);

/**
 * @swagger
 * /models/{id}:
 *   put:
 *     summary: Update a model
 *     description: Updates the model with new information. This includes checking if the status update is valid based on the allowed status updates.
 *     tags:
 *       - Models
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the Model to update
 *         schema:
 *           type: string
 *           example: M-8971bc23
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               modelName:
 *                 type: string
 *                 example: meta/llama
 *               modelDescription:
 *                 type: string
 *                 example: Meta developed and publicly released the Llama 2 family of large language models (LLMs), a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters.
 *               modelPromoText:
 *                 type: string
 *                 example: Llama 2 is a collection of pretrained and fine-tuned generative text models ranging in scale from 7 billion to 70 billion parameters. This is the repository for the 7B pretrained model.
 *               modelCardUrl:
 *                 type: string
 *                 example: https://huggingface.co/meta-llama/Llama-2-7b
 *               modelVisibility:
 *                 type: string
 *                 example: protected
 *               modelTags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["budget2023", "budget2024"]
 *               modelCustomAttrs:
 *                 type: json
 *                 items:
 *                   type: string
 *                 example: {"key": "profanity_check", "value": "pass"}
 *               status:
 *                 type: string
 *                 example: draft
 *               prevPiiFree:
 *                 type: string
 *                 example: no
 *               prevBiasFree:
 *                 type: string
 *                 example: no
 *               prevHapFree:
 *                 type: string
 *                 example: no
 *               prevCopyrightFree:
 *                 type: string
 *                 example: no
 *               version:
 *                 type: number
 *                 example: 1
 *               prevStatus:
 *                 type: string
 *                 example: draft
 *             required:
 *               - status
 *               - prevStatus
 *               - version
 *     responses:
 *       200:
 *         description: Model updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Model updated successfully"
 *                 data:
 *                   type: object
 *                   description: Updated Model information.
 *       400:
 *         description: Invalid status update or bad request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   example: "E_VAL_007"
 *                 message:
 *                   type: string
 *                   example: "Invalid status update from currentStatus to dataset.status"
 *       401:
 *         description: Unauthorized. Bearer token is missing or invalid.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   example: "E_AUTH_001"
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 */
ModelRouter.put(
  '/models/:id',
  validateHeaderAndUpdateRequest,
  ModelUpdateSchema,
  validateRequest,
  modelController.updateModel,
);
export default ModelRouter;
