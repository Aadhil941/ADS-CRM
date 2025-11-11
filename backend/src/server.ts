import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { CustomerController } from './controllers/CustomerController';
import { errorHandler, requestLogger } from './middleware/errorHandler';
import { validateCreateCustomer, validateUpdateCustomer } from './middleware/validator';
import { validateRequest } from './middleware/errorHandler';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Initialize controller
const customerController = new CustomerController();

// Routes
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Customer routes
app.get('/api/customers', customerController.getAllCustomers);
app.get('/api/customers/:id', customerController.getCustomerById);
app.post('/api/customers', validateCreateCustomer, validateRequest, customerController.createCustomer);
app.put('/api/customers/:id', validateUpdateCustomer, validateRequest, customerController.updateCustomer);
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

