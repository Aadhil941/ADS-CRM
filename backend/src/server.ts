import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { CustomerController } from './controllers/CustomerController';
import { errorHandler, requestLogger } from './middleware/errorHandler';
import { validateCreateCustomer, validateUpdateCustomer } from './middleware/validator';
import { validateRequest } from './middleware/errorHandler';
import { swaggerSpec } from './config/swagger';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Initialize controller
const customerController = new CustomerController();

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Customer Account Management API Documentation',
}));

// Routes
/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns the health status of the API server
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Server is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 message:
 *                   type: string
 *                   example: Server is running
 */
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Customer routes
/**
 * @swagger
 * /api/customers:
 *   get:
 *     summary: Get all customer accounts
 *     description: Retrieve a list of all customer accounts
 *     tags: [Customers]
 *     responses:
 *       200:
 *         description: List of customer accounts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CustomerAccount'
 *             example:
 *               data:
 *                 - account_id: "123e4567-e89b-12d3-a456-426614174000"
 *                   first_name: "John"
 *                   last_name: "Doe"
 *                   email: "john.doe@example.com"
 *                   phone_number: "+1234567890"
 *                   address: "123 Main St"
 *                   city: "New York"
 *                   state: "NY"
 *                   country: "USA"
 *                   date_created: "2024-01-01T00:00:00.000Z"
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
app.get('/api/customers', customerController.getAllCustomers);

/**
 * @swagger
 * /api/customers/{id}:
 *   get:
 *     summary: Get customer account by ID
 *     description: Retrieve a specific customer account by its unique identifier
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Customer account UUID
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Customer account retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/CustomerAccount'
 *             example:
 *               data:
 *                 account_id: "123e4567-e89b-12d3-a456-426614174000"
 *                 first_name: "John"
 *                 last_name: "Doe"
 *                 email: "john.doe@example.com"
 *                 phone_number: "+1234567890"
 *                 address: "123 Main St"
 *                 city: "New York"
 *                 state: "NY"
 *                 country: "USA"
 *                 date_created: "2024-01-01T00:00:00.000Z"
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
app.get('/api/customers/:id', customerController.getCustomerById);

/**
 * @swagger
 * /api/customers:
 *   post:
 *     summary: Create a new customer account
 *     description: Create a new customer account with the provided information. First name, last name, and email are required fields.
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCustomerAccountDTO'
 *           example:
 *             first_name: "John"
 *             last_name: "Doe"
 *             email: "john.doe@example.com"
 *             phone_number: "+1234567890"
 *             address: "123 Main St"
 *             city: "New York"
 *             state: "NY"
 *             country: "USA"
 *     responses:
 *       201:
 *         description: Customer account created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/CustomerAccount'
 *             example:
 *               data:
 *                 account_id: "123e4567-e89b-12d3-a456-426614174000"
 *                 first_name: "John"
 *                 last_name: "Doe"
 *                 email: "john.doe@example.com"
 *                 phone_number: "+1234567890"
 *                 address: "123 Main St"
 *                 city: "New York"
 *                 state: "NY"
 *                 country: "USA"
 *                 date_created: "2024-01-01T00:00:00.000Z"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
app.post('/api/customers', validateCreateCustomer, validateRequest, customerController.createCustomer);

/**
 * @swagger
 * /api/customers/{id}:
 *   put:
 *     summary: Update a customer account
 *     description: Update an existing customer account. All fields are optional - only provided fields will be updated.
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Customer account UUID
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCustomerAccountDTO'
 *           example:
 *             first_name: "Jane"
 *             last_name: "Doe"
 *             email: "jane.doe@example.com"
 *     responses:
 *       200:
 *         description: Customer account updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/CustomerAccount'
 *             example:
 *               data:
 *                 account_id: "123e4567-e89b-12d3-a456-426614174000"
 *                 first_name: "Jane"
 *                 last_name: "Doe"
 *                 email: "jane.doe@example.com"
 *                 phone_number: "+1234567890"
 *                 address: "123 Main St"
 *                 city: "New York"
 *                 state: "NY"
 *                 country: "USA"
 *                 date_created: "2024-01-01T00:00:00.000Z"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
app.put('/api/customers/:id', validateUpdateCustomer, validateRequest, customerController.updateCustomer);

/**
 * @swagger
 * /api/customers/{id}:
 *   delete:
 *     summary: Delete a customer account
 *     description: Delete a customer account by its unique identifier
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Customer account UUID
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Customer account deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Customer account deleted successfully"
 *             example:
 *               message: "Customer account deleted successfully"
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
app.delete('/api/customers/:id', customerController.deleteCustomer);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

export default app;

