import * as express from 'express';
import { DatasetAccessController } from './dataset_access_controller';
import { DatasetAccessService } from './dataset_access_service';
import { validateRequest } from '../middlewares/validate_request';
import {
  requestDatasetAccessSchema,
  processDatasetAccessSchema,
  cancelDatasetAccessSchema,
} from '../middlewares/schema';
import { validateHeaderAndUpdateRequest } from '../middlewares/auth';

const DatasetAccessRouter = express.Router();
const dsAccessService = new DatasetAccessService();
const datasetAccessController: DatasetAccessController =
  new DatasetAccessController(dsAccessService);

/**
 * @swagger
 * /datasets/access-requests:
 *   post:
 *     summary: Request dataset access
 *     tags: [Dataset Access]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dsId:
 *                 type: string
 *                 example: DS-1711697779774
 *               dsName:
 *                 type: string
 *                 example: BloomBerg data
 *               dsOwnerOrg:
 *                 type: string
 *                 example: ORG-99999
 *               status:
 *                 type: string
 *                 example: submitted
 *               requestorComments:
 *                 type: string
 *                 example: Requesting access for dataset to finetune model
 *             required:
 *               - dsId
 *               - dsOwnerOrg
 *               - status
 *     responses:
 *       201:
 *         description: Dataset Access Request created successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
DatasetAccessRouter.post(
  '/datasets/access-requests',
  validateHeaderAndUpdateRequest,
  requestDatasetAccessSchema,
  validateRequest,
  datasetAccessController.requestDatasetAccess,
);

/**
 * @swagger
 * /datasets/access-requests/process/{id}:
 *   put:
 *     summary: Process dataset access request
 *     tags: [Dataset Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the dataset access request to be updated
 *         schema:
 *           type: string
 *           example: DSA-1713534727592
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
 *                 example: approving request
 *               dsOwnerOrg:
 *                 type: string
 *                 example: ORG-1234
 *               version:
 *                  type: number
 *                  example: 0
 *             required:
 *               - prevStatus
 *               - status
 *               - comments
 *               - dsOwnerOrg
 *               - version
 *     responses:
 *       200:
 *         description: Dataset Access Request processed successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
DatasetAccessRouter.put(
  '/datasets/access-requests/process/:id',
  validateHeaderAndUpdateRequest,
  processDatasetAccessSchema,
  validateRequest,
  datasetAccessController.processDatasetAccessRequest,
);

/**
 * @swagger
 * /datasets/access-requests/cancel/{id}:
 *   put:
 *     summary: Cancel dataset access request
 *     tags: [Dataset Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the dataset access request to be updated
 *         schema:
 *           type: string
 *           example: DSA-1713534727592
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
 *                 example: cancelled
 *               comments:
 *                 type: string
 *                 example: Cancelling as no longer required
 *               requestorOrg:
 *                 type: string
 *                 example: ORG-12345
 *               version:
 *                 type: number
 *                 example: 0
 *             required:
 *               - prevStatus
 *               - status
 *               - comments
 *               - requestorOrg
 *               - version
 *     responses:
 *       200:
 *         description: Dataset Access Request cancelled successfully
 *       500:
 *         description: Internal server error
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
DatasetAccessRouter.put(
  '/datasets/access-requests/cancel/:id',
  validateHeaderAndUpdateRequest,
  cancelDatasetAccessSchema,
  validateRequest,
  datasetAccessController.cancelDatasetAccessRequest,
);

/**
 * @swagger
 * /datasets/access-requests/pending-on-user-org:
 *   get:
 *     summary: This API retrieves all pending dataset access requests received by user organization
 *     tags: [Dataset Access]
 *     responses:
 *       200:
 *         description: List of dataset access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsAccessId:
 *                     type: string
 *                     example: DSA-1716542321341
 *                   dsId:
 *                     type: string
 *                     example: DS-8971bc23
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
DatasetAccessRouter.get(
  '/datasets/access-requests/pending-on-user-org',
  validateHeaderAndUpdateRequest,
  datasetAccessController.getPendingDSAccessRequestsReceivedByOrg,
);

/**
 * @swagger
 * /datasets/access-requests/processed-by-user-org:
 *   get:
 *     summary: This API retrieves all dataset access requests processed by user organization
 *     tags: [Dataset Access]
 *     responses:
 *       200:
 *         description: List of dataset access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsAccessId:
 *                     type: string
 *                     example: DSA-1716542321341
 *                   dsId:
 *                     type: string
 *                     example: DS-1716182921798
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
DatasetAccessRouter.get(
  '/datasets/access-requests/processed-by-user-org',
  validateHeaderAndUpdateRequest,
  datasetAccessController.getDSAccessRequestsProcessedByUserOrg,
);

/**
 * @swagger
 * /datasets/access-requests/requested-by-user-org:
 *   get:
 *     summary: This API retrieves all dataset access requests made by user organization
 *     tags: [Dataset Access]
 *     responses:
 *       200:
 *         description: List of dataset access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsAccessId:
 *                     type: string
 *                     example: DSA-1716542321341
 *                   dsId:
 *                     type: string
 *                     example: DS-1716182921798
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
DatasetAccessRouter.get(
  '/datasets/access-requests/requested-by-user-org',
  validateHeaderAndUpdateRequest,
  datasetAccessController.getDSAccessRequestsMadeByUserOrg,
);

/**
 * @swagger
 * /datasets/access-requests/{id}:
 *   get:
 *     summary: This API retrieves datasets access request by id
 *     tags: [Dataset Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the dataset access request to retrieve
 *         schema:
 *           type: string
 *           example: DSA-1716542321341
 *     responses:
 *       200:
 *         description: List of dataset access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsId:
 *                     type: string
 *                     example: DS-1716182921798
 *                   dsOwnerOrg:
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
DatasetAccessRouter.get(
  '/datasets/access-requests/:id',
  validateHeaderAndUpdateRequest,
  datasetAccessController.getDSAccessRequestById,
);

/**
 * @swagger
 * /datasets/access-requests/latest-request-by-requestor/{id}:
 *   get:
 *     summary: This API retrieves datasets access request for a given dataset by requestor
 *     tags: [Dataset Access]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the dataset for which the dataset access request to retrieve
 *         schema:
 *           type: string
 *           example: DS-1716542321341
 *     responses:
 *       200:
 *         description: List of dataset access requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsAccessId:
 *                     type: string
 *                     example: DSA-1716542321341
 *                   status:
 *                     type: string
 *                     example: submitted/approved/rejected/revoked/cancelled
 *       500:
 *         description: Internal server error
 */
DatasetAccessRouter.get(
  '/datasets/access-requests/latest-request-by-requestor/:id',
  validateHeaderAndUpdateRequest,
  datasetAccessController.getLatestDSAccessRequestByRequestor,
);

export default DatasetAccessRouter;
