import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Customer Account Management API',
      version: '1.0.0',
      description: 'A comprehensive REST API for managing customer accounts. This API provides endpoints for creating, reading, updating, and deleting customer account information.',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3002',
        description: 'Development server',
      },
      {
        url: 'http://localhost:3002/api',
        description: 'Development server (with /api prefix)',
      },
    ],
    tags: [
      {
        name: 'Health',
        description: 'Health check endpoints',
      },
      {
        name: 'Customers',
        description: 'Customer account management endpoints',
      },
    ],
    components: {
      schemas: {
        CustomerAccount: {
          type: 'object',
          required: ['account_id', 'first_name', 'last_name', 'email', 'date_created'],
          properties: {
            account_id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique identifier for the customer account',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            first_name: {
              type: 'string',
              maxLength: 100,
              description: 'Customer first name',
              example: 'John',
            },
            last_name: {
              type: 'string',
              maxLength: 100,
              description: 'Customer last name',
              example: 'Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              maxLength: 255,
              description: 'Customer email address',
              example: 'john.doe@example.com',
            },
            phone_number: {
              type: 'string',
              nullable: true,
              maxLength: 20,
              description: 'Customer phone number',
              example: '+1234567890',
            },
            address: {
              type: 'string',
              nullable: true,
              maxLength: 500,
              description: 'Customer street address',
              example: '123 Main St',
            },
            city: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer city',
              example: 'New York',
            },
            state: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer state or province',
              example: 'NY',
            },
            country: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer country',
              example: 'USA',
            },
            date_created: {
              type: 'string',
              format: 'date-time',
              description: 'Date and time when the customer account was created',
              example: '2024-01-01T00:00:00.000Z',
            },
          },
        },
        CreateCustomerAccountDTO: {
          type: 'object',
          required: ['first_name', 'last_name', 'email'],
          properties: {
            first_name: {
              type: 'string',
              maxLength: 100,
              description: 'Customer first name',
              example: 'John',
            },
            last_name: {
              type: 'string',
              maxLength: 100,
              description: 'Customer last name',
              example: 'Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              maxLength: 255,
              description: 'Customer email address',
              example: 'john.doe@example.com',
            },
            phone_number: {
              type: 'string',
              nullable: true,
              maxLength: 20,
              description: 'Customer phone number',
              example: '+1234567890',
            },
            address: {
              type: 'string',
              nullable: true,
              maxLength: 500,
              description: 'Customer street address',
              example: '123 Main St',
            },
            city: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer city',
              example: 'New York',
            },
            state: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer state or province',
              example: 'NY',
            },
            country: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer country',
              example: 'USA',
            },
          },
        },
        UpdateCustomerAccountDTO: {
          type: 'object',
          properties: {
            first_name: {
              type: 'string',
              maxLength: 100,
              description: 'Customer first name',
              example: 'Jane',
            },
            last_name: {
              type: 'string',
              maxLength: 100,
              description: 'Customer last name',
              example: 'Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              maxLength: 255,
              description: 'Customer email address',
              example: 'jane.doe@example.com',
            },
            phone_number: {
              type: 'string',
              nullable: true,
              maxLength: 20,
              description: 'Customer phone number',
              example: '+1234567890',
            },
            address: {
              type: 'string',
              nullable: true,
              maxLength: 500,
              description: 'Customer street address',
              example: '456 Oak Ave',
            },
            city: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer city',
              example: 'Los Angeles',
            },
            state: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer state or province',
              example: 'CA',
            },
            country: {
              type: 'string',
              nullable: true,
              maxLength: 100,
              description: 'Customer country',
              example: 'USA',
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            data: {
              oneOf: [
                { $ref: '#/components/schemas/CustomerAccount' },
                {
                  type: 'array',
                  items: { $ref: '#/components/schemas/CustomerAccount' },
                },
                {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Customer account deleted successfully',
                    },
                  },
                },
              ],
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  description: 'Error message',
                  example: 'Customer not found',
                },
                code: {
                  type: 'string',
                  description: 'Error code',
                  example: 'CUSTOMER_NOT_FOUND',
                },
                statusCode: {
                  type: 'integer',
                  description: 'HTTP status code',
                  example: 404,
                },
                details: {
                  type: 'array',
                  description: 'Validation error details (only present for validation errors)',
                  items: {
                    type: 'object',
                    properties: {
                      type: {
                        type: 'string',
                        example: 'field',
                      },
                      msg: {
                        type: 'string',
                        example: 'First name is required',
                      },
                      path: {
                        type: 'string',
                        example: 'first_name',
                      },
                      location: {
                        type: 'string',
                        example: 'body',
                      },
                    },
                  },
                },
              },
              required: ['message', 'statusCode'],
            },
          },
        },
        ValidationError: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  example: 'Validation failed',
                },
                statusCode: {
                  type: 'integer',
                  example: 400,
                },
                details: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      type: {
                        type: 'string',
                        example: 'field',
                      },
                      msg: {
                        type: 'string',
                        example: 'First name is required',
                      },
                      path: {
                        type: 'string',
                        example: 'first_name',
                      },
                      location: {
                        type: 'string',
                        example: 'body',
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        NotFound: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                error: {
                  message: 'Customer not found',
                  code: 'CUSTOMER_NOT_FOUND',
                  statusCode: 404,
                },
              },
            },
          },
        },
        BadRequest: {
          description: 'Bad request - validation error or invalid input',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ValidationError',
              },
              example: {
                error: {
                  message: 'Validation failed',
                  statusCode: 400,
                  details: [
                    {
                      type: 'field',
                      msg: 'First name is required',
                      path: 'first_name',
                      location: 'body',
                    },
                  ],
                },
              },
            },
          },
        },
        InternalServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                error: {
                  message: 'Internal server error',
                  statusCode: 500,
                },
              },
            },
          },
        },
        Conflict: {
          description: 'Conflict - resource already exists',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                error: {
                  message: 'Email already exists',
                  code: 'EMAIL_ALREADY_EXISTS',
                  statusCode: 409,
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/server.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

