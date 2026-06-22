import express from 'express';
import CORS from './utils/cors';
import DatasetRouter from './datasets/dataset_router';
import DatasetAccessRouter from './dataset_access/dataset_access_router';
import ModelRouter from './models/model_router';
import ModelAccessRouter from './model_access/model_access_router';
import { SwaggerConfig } from './helpers/swagger_helper';
import * as swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import * as fs from 'fs';

import * as log4js from 'log4js';

const logger = log4js.getLogger('BRAVE.AI');
const swaggerSpec = swaggerJSDoc(SwaggerConfig);
const app = express();
const filePath = './swagger_output.json';

// Write swagger JSON string to file for reference.We are not using this file for generating swagger UI.
fs.writeFile(filePath, JSON.stringify(swaggerSpec, null, 2), (err: unknown) => {
  if (err) {
    logger.error(`app :: Error writing file: `, err);
  } else {
    logger.info(`Swagger JSON data has been written to`, filePath);
  }
});

app.use('/braveai/v1/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '1.5MB' }));
app.use(CORS.handle);

app.use('/braveai/v1', DatasetRouter);
app.use('/braveai/v1', DatasetAccessRouter);
app.use('/braveai/v1', ModelRouter);
app.use('/braveai/v1', ModelAccessRouter);
export default app;
