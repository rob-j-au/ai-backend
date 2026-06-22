const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Braveai API',
    version: '1.0.0',
    description: 'REST API for Swagger Documentation (Casper Braveai)',
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [
    {
      bearerAuth: [], // Apply the Bearer token security scheme globally
    },
  ],
  servers: [
    {
      url: '/braveai/v1',
      description: 'Development server',
    },
  ],
};

export const SwaggerConfig = {
  swaggerDefinition,
  apis: [
    './src/datasets/dataset_router.ts',
    './src/dataset_access/dataset_access_router.ts',
    './src/models/model_router.ts',
    './src/model_access/model_access_router.ts',
  ],
};
