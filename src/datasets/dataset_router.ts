import * as express from 'express';
import { DatasetController } from './dataset_controller';
import { datasetService } from './dataset_service';
import { validateRequest } from '../middlewares/validate_request';
import { datasetSchema, datasetUpdateSchema } from '../middlewares/schema';
import { validateHeaderAndUpdateRequest } from '../middlewares/auth';

const DatasetRouter = express.Router();

const datasetController: DatasetController = new DatasetController(
  datasetService,
);

/**
 * @swagger
 * /datasets:
 *   post:
 *     summary: Create a new dataset
 *     tags: [Datasets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dsName:
 *                 type: string
 *                 example: BloomBerg data
 *               dsType:
 *                 type: string
 *                 example: training_ds
 *               dsDescription:
 *                 type: string
 *                 example: Financial Services data from bloomberg 2023 articles
 *               dsPromoText:
 *                 type: string
 *                 example: Financial Services data from bloomberg 2023 articles
 *               dsUrl:
 *                 type: string
 *                 example: https://www.bloomberg.com/dsx/v1
 *               dsHash:
 *                 type: string
 *                 example: xxxx
 *               dsTags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["finance", "insurance", "rag"]
 *               dsCustomAttrs:
 *                 type: json
 *                 items:
 *                   type: string
 *                 example: [{"key": "profanity_check", "value": "pass"}]
 *               status:
 *                 type: string
 *                 example: draft
 *               dsVisibility:
 *                 type: string
 *                 example: private
 *               piiFree:
 *                 type: string
 *                 example: not_verified
 *               hapFree:
 *                 type: string
 *                 example: not_verified
 *               copyrightFree:
 *                 type: string
 *                 example: not_verified
 *               governancePlatform:
 *                 type: string
 *                 example: x.gov
 *             required:
 *               - dsName
 *               - dsType
 *               - dsHash
 *               - dsVisibility
 *     responses:
 *       201:
 *         description: Dataset created successfully
 *       500:
 *         description: Internal server error
 */
DatasetRouter.post(
  '/datasets',
  validateHeaderAndUpdateRequest,
  datasetSchema,
  validateRequest,
  datasetController.createDataset,
);

/**
 * @swagger
 * /datasets/external:
 *   get:
 *     summary: Get all external datasets
 *     tags: [Datasets]
 *     responses:
 *       200:
 *         description: List of datasets
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsId:
 *                     type: string
 *                     example: DS-8971bc23-7edd-4bf2-938b-a7f9365e1316
 *                   dsName:
 *                     type: string
 *                     example: BloomBerg data
 *                   dsType:
 *                     type: string
 *                     example: training_ds
 *       500:
 *         description: Internal server error
 */
DatasetRouter.get(
  '/datasets/external',
  validateHeaderAndUpdateRequest,
  datasetController.getAllExternalDatasets,
);

/**
 * @swagger
 * /datasets/external/approved:
 *   get:
 *     summary: Get all external datasets accessible to my org
 *     tags: [Datasets]
 *     responses:
 *       200:
 *         description: List of external datasets accessible to my org
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsId:
 *                     type: string
 *                     example: DS-1713530122304
 *                   dsName:
 *                     type: string
 *                     example: BloomBerg data
 *                   dsDescription:
 *                     type: string
 *                     example: BloomBerg data
 *                   dsPromoText:
 *                     type: string
 *                     example: BloomBerg data
 *                   dsUrl:
 *                     type: string
 *                     example: https://dsUrl.com
 *                   status:
 *                     type: string
 *                     example: published
 *                   dsVisibility:
 *                     type: string
 *                     example: protected
 *                   dsOwnerOrg:
 *                     type: string
 *                     example: ORG-12345
 *                   dsHash:
 *                     type: string
 *                     example: 2321332asdd234
 *                   dsTags:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["finance","year2023"]
 *                   dsCustomAttrs:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         key:
 *                           type: string
 *                           example: isPiiFree
 *                         value:
 *                           type : string
 *                           example: yes
 *                   DatasetAccesses:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         dsAccessId:
 *                           type: string
 *                           example: DSA-1713530122304
 *                         status:
 *                           type : string
 *                           example: approved
 *                         dsOwnerOrg:
 *                           type: string
 *                           example: ORG-12345
 *                         requestorOrg:
 *                           type : string
 *                           example: ORG-99999
 *                         requestorId:
 *                           type: string
 *                           example: USER-1234
 *       500:
 *         description: Internal server error
 */
DatasetRouter.get(
  '/datasets/external/approved',
  validateHeaderAndUpdateRequest,
  datasetController.getAllExternalDatasetsAccessibleToMyOrg,
);

/**
 * @swagger
 * /datasets/self:
 *   get:
 *     summary: Get all datasets for logged in org
 *     tags: [Datasets]
 *     responses:
 *       200:
 *         description: List of datasets
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dsId:
 *                     type: string
 *                     example: D-8971bc23-7edd-4bf2-938b-a7f9365e1316
 *                   dsName:
 *                     type: string
 *                     example: BloomBerg data
 *                   dsType:
 *                     type: string
 *                     example: training_ds
 *       500:
 *         description: Internal server error
 */
DatasetRouter.get(
  '/datasets/self',
  validateHeaderAndUpdateRequest,
  datasetController.getAllDatasetsByOrg,
);

/**
 * @swagger
 * /datasets/{id}:
 *   put:
 *     summary: Update a dataset
 *     description: Updates the dataset with new information. This includes checking if the status update is valid based on the allowed status updates.
 *     tags:
 *       - Datasets
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the dataset to retrieve
 *         schema:
 *           type: string
 *           example: DS-8971bc23-7edd-4bf2-938b-a7f9365e1316
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dsName:
 *                 type: string
 *                 example: BloomBerg data
 *               dsType:
 *                 type: string
 *                 example: training_ds
 *               dsDescription:
 *                 type: string
 *                 example: Financial Services data from bloomberg 2023 articles
 *               dsPromoText:
 *                 type: string
 *                 example: Financial Services data from bloomberg 2023 articles
 *               dsUrl:
 *                 type: string
 *                 example: https://www.bloomberg.com/dsx/v1
 *               dsHash:
 *                 type: string
 *                 example: xxxx
 *               dsTags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["budget2023", "budget2024"]
 *               dsCustomAttrs:
 *                 type: json
 *                 items:
 *                   type: string
 *                 example: [{"key": "profanity_check", "value": "pass"}]
 *               status:
 *                 type: string
 *                 example: draft
 *               dsVisibility:
 *                 type: string
 *                 example: private
 *               version:
 *                 type: number
 *                 example: 1
 *               prevStatus:
 *                 type: string
 *                 example: draft
 *             required:
 *               - dsName
 *     responses:
 *       200:
 *         description: Dataset updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Dataset updated successfully"
 *                 data:
 *                   type: object
 *                   description: Updated dataset information.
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
DatasetRouter.put(
  '/datasets/:id',
  validateHeaderAndUpdateRequest,
  datasetUpdateSchema,
  validateRequest,
  datasetController.updateDataset,
);

/**
 * @swagger
 * /datasets/{id}:
 *   get:
 *     summary: Get a dataset by ID
 *     tags: [Datasets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the dataset to retrieve
 *         schema:
 *           type: string
 *           example: D-8971bc23-7edd-4bf2-938b-a7f9365e1316
 *     responses:
 *       200:
 *         description: Details of the dataset
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 dsId:
 *                   type: string
 *                   example: D-8971bc23-7edd-4bf2-938b-a7f9365e1316
 *                 dsName:
 *                   type: string
 *                   example: BloomBerg data
 *                 dsType:
 *                   type: string
 *                   example: training_ds
 *       404:
 *         description: Dataset not found
 *       500:
 *         description: Internal server error
 */
DatasetRouter.get(
  '/datasets/:id',
  validateHeaderAndUpdateRequest,
  datasetController.getDatasetById,
);

export default DatasetRouter;
