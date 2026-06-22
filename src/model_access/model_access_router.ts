import * as express from 'express';
import { ModelAccessController } from './model_access_controller';
import { ModelAccessService } from './model_access_service';
import { validateRequest } from '../middlewares/validate_request';
import {
  cancelModelAccessSchema,
  processModelAccessSchema,
  requestModelAccessSchema,
} from '../middlewares/schema';
import { validateHeaderAndUpdateRequest } from '../middlewares/auth';

const ModelAccessRouter = express.Router();
const modelAccessService = new ModelAccessService();
const modelAccessController: ModelAccessController = new ModelAccessController(
  modelAccessService,
);

/**
 * @swagger
 * /models/access-requests:
 *   post:
 *     summary: Request model access
 *     tags: [Model Access]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               modelId:
 *                 type: string
 *                 example: M-1711697779774
 *               modelName:
 *                 type: string
 *                 example: meta-llama/Llama-2-7b
 *               modelOwnerOrg:
 *                 type: string
 *                 example: ORG-99999
 *               status:
 *                 type: string
 *                 example: submitted
 *               requestorComments:
 *                 type: string
 *                 example: Requesting access for model to finetune model
 *             required:
 *               - modelId
 *               - modelOwnerOrg
 *               - status
 *     responses:
 *       201:
 *         description: Model Access Request created successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
ModelAccessRouter.post(
  '/models/access-requests',
  validateHeaderAndUpdateRequest,
  requestModelAccessSchema,
  validateRequest,
  modelAccessController.requestModelAccess,
);

/**
 * @swagger
 * /models/access-requests/process/{id}:
 *   put:
 *     summary: Process model access request
 *     tags: [Model Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the model access request to be updated
 *         schema:
 *           type: string
 *           example: MA-1713534727592
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               prevStatus:
 *                 type: string
 *                 example: submitted
 *               status:
 *                 type: string
 *                 example: approved/rejected/revoked
 *               comments:
 *                 type: string
 *                 example: Requesting access for model
 *               modelOwnerOrg:
 *                 type: string
 *                 example: ORG-1234
 *               version:
 *                  type: number
 *                  example: 0
 *             required:
 *               - status
 *               - comments
 *               - modelOwnerOrg
 *     responses:
 *       200:
 *         description: Model Access Request processed successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
ModelAccessRouter.put(
  '/models/access-requests/process/:id',
  validateHeaderAndUpdateRequest,
  processModelAccessSchema,
  validateRequest,
  modelAccessController.processModelAccessRequest,
);

/**
 * @swagger
 * /models/access-requests/cancel/{id}:
 *   put:
 *     summary: Cancel model access request
 *     tags: [Model Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the model access request to be updated
 *         schema:
 *           type: string
 *           example: MA-1713534727592
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: cancelled
 *               comments:
 *                 type: string
 *                 example: Requesting access for model
 *               requestorOrg:
 *                 type: string
 *                 example: ORG-1234
 *               prevStatus:
 *                 type: string
 *                 example: submitted
 *               version:
 *                 type: string
 *                 example: 0
 *             required:
 *               - status
 *               - comments
 *               - requestorOrg
 *               - version
 *     responses:
 *       200:
 *         description: Model Access Request cancelled successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
ModelAccessRouter.put(
  '/models/access-requests/cancel/:id',
  validateHeaderAndUpdateRequest,
  cancelModelAccessSchema,
  validateRequest,
  modelAccessController.cancelModelAccessRequest,
);

/**
 * @swagger
 * /models/access-requests/pending-on-user-org:
 *   get:
 *     summary: This API retrieves all pending model access requests received by user organization
 *     tags: [Model Access]
 *     responses:
 *       200:
 *         description: List of model access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelAccessId:
 *                     type: string
 *                     example: MA-8971bc237edd4bf2
 *                   modelId:
 *                     type: string
 *                     example: M-8971bc23
 *                   requestorId:
 *                     type: string
 *                     example: Org-1
 *                   approver_comments:
 *                     type: string
 *                     example: Test Comment for access request approval/rejection
 *                   revocation_comments:
 *                     type: string
 *                     example: Test Comment for access request revocation
 *                   requestor_comments:
 *                     type: string
 *                     example: Test Comment for access request
 *                   cancellation_comments:
 *                     type: string
 *                     example: Test Comment for access request cancellation
 *                   status:
 *                     type: string
 *                     example: submitted/approved/rejected/expired
 *                   updatedTimestamp:
 *                      type: string
 *                      example: 2024-04-19 13:52:07.593+00
 *       500:
 *         description: Internal server error
 */
ModelAccessRouter.get(
  '/models/access-requests/pending-on-user-org',
  validateHeaderAndUpdateRequest,
  modelAccessController.getPendingModelAccessRequestsReceivedByOrg,
);

/**
 * @swagger
 * /models/access-requests/processed-by-user-org:
 *   get:
 *     summary: This API retrieves all model access requests processed by user organization
 *     tags: [Model Access]
 *     responses:
 *       200:
 *         description: List of model access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelAccessId:
 *                     type: string
 *                     example: MA-8971bc23a7f9365e1316
 *                   modelId:
 *                     type: string
 *                     example: M-8971bc237f9365e1316
 *                   requestorId:
 *                     type: string
 *                     example: Org-1
 *                   approver_comments:
 *                     type: string
 *                     example: Test Comment for access request approval/rejection
 *                   revocation_comments:
 *                     type: string
 *                     example: Test Comment for access request revocation
 *                   requestor_comments:
 *                     type: string
 *                     example: Test Comment for access request
 *                   cancellation_comments:
 *                     type: string
 *                     example: Test Comment for access request cancellation
 *                   status:
 *                     type: string
 *                     example: submitted/approved/rejected/expired
 *                   updatedTimestamp:
 *                      type: string
 *                      example: 2024-04-19 13:52:07.593+00
 *       500:
 *         description: Internal server error
 */
ModelAccessRouter.get(
  '/models/access-requests/processed-by-user-org',
  validateHeaderAndUpdateRequest,
  modelAccessController.getModelAccessRequestsProcessedByUserOrg,
);

/**
 * @swagger
 * /models/access-requests/requested-by-user-org:
 *   get:
 *     summary: This API retrieves all model access requests made by user organization
 *     tags: [Model Access]
 *     responses:
 *       200:
 *         description: List of model access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelAccessId:
 *                     type: string
 *                     example: MA-8971bc237f9365e1316
 *                   modelId:
 *                     type: string
 *                     example: M-8971bc237f9365e1316
 *                   requestorId:
 *                     type: string
 *                     example: Org-1
 *                   approver_comments:
 *                     type: string
 *                     example: Test Comment for access request approval/rejection
 *                   revocation_comments:
 *                     type: string
 *                     example: Test Comment for access request revocation
 *                   requestor_comments:
 *                     type: string
 *                     example: Test Comment for access request
 *                   cancellation_comments:
 *                     type: string
 *                     example: Test Comment for access request cancellation
 *                   status:
 *                     type: string
 *                     example: submitted/approved/rejected/revoked/cancelled
 *                   updatedTimestamp:
 *                      type: string
 *                      example: 2024-04-19 13:52:07.593+00
 *       500:
 *         description: Internal server error
 */
ModelAccessRouter.get(
  '/models/access-requests/requested-by-user-org',
  validateHeaderAndUpdateRequest,
  modelAccessController.getModelAccessRequestsMadeByUserOrg,
);

/**
 * @swagger
 * /models/access-requests/{id}:
 *   get:
 *     summary: This API retrieves model access request by id
 *     tags: [Model Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the model access request to retrieve
 *         schema:
 *           type: string
 *           example: MA-8971bc237f9365e1316
 *     responses:
 *       200:
 *         description: List of model access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelId:
 *                     type: string
 *                     example: M-8971bc237f9365e1316
 *                   modelOwnerOrg:
 *                     type: string
 *                     example: Org-2
 *                   requestorId:
 *                     type: string
 *                     example: Org-1
 *                   status:
 *                     type: string
 *                     example: submitted/approved/rejected/revoked/cancelled
 *                   updatedBy:
 *                     type: string
 *                     example: John Doe
 *                   updatedTimestamp:
 *                      type: string
 *                      example: 2024-04-19 13:52:07.593+00
 *                   approver_comments:
 *                     type: string
 *                     example: Test Comment for access request approval/rejection
 *                   revocation_comments:
 *                     type: string
 *                     example: Test Comment for access request revocation
 *                   requestor_comments:
 *                     type: string
 *                     example: Test Comment for access request
 *                   cancellation_comments:
 *                     type: string
 *                     example: Test Comment for access request cancellation
 *                   deployHash:
 *                     type: string
 *                     example: 8971bc237edd4bf2938ba7f9365e1316
 *                   deployStatus:
 *                     type: string
 *                     example: processed
 *       500:
 *         description: Internal server error
 */
ModelAccessRouter.get(
  '/models/access-requests/:id',
  validateHeaderAndUpdateRequest,
  modelAccessController.getModelAccessRequestById,
);

/**
 * @swagger
 * /models/access-requests/latest-request-by-requestor/{id}:
 *   get:
 *     summary: This API retrieves model access request for a given model by requestor
 *     tags: [Model Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the model for which the dataset access request to retrieve
 *         schema:
 *           type: string
 *           example: M-8971bc237f9365e1316
 *     responses:
 *       200:
 *         description: List of model access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   modelAccessId:
 *                     type: string
 *                     example: MA-8971bc237f9365e1316
 *                   status:
 *                     type: string
 *                     example: submitted/approved/rejected/revoked/cancelled
 *       500:
 *         description: Internal server error
 */
ModelAccessRouter.get(
  '/models/access-requests/latest-request-by-requestor/:id',
  validateHeaderAndUpdateRequest,
  modelAccessController.getLatestModelAccessRequestByRequestor,
);

export default ModelAccessRouter;
