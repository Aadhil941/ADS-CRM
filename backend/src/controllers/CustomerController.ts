import { Request, Response, NextFunction } from 'express';
import { CustomerService } from '../services/CustomerService';
import { CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../models/CustomerAccount';

/**
 * Controller for Customer Account operations
 * Handles HTTP requests and delegates to Service layer
 */
export class CustomerController {
  private customerService: CustomerService;

  constructor(customerService?: CustomerService) {
    this.customerService = customerService || new CustomerService();
  }

  /**
   * GET /api/customers
   * Get all customer accounts
   */
  getAllCustomers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const customers = await this.customerService.getAllCustomers();
      res.status(200).json({ data: customers });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/customers/:id
   * Get a single customer account by ID
   */
  getCustomerById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const customer = await this.customerService.getCustomerById(id);
      res.status(200).json({ data: customer });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/customers
   * Create a new customer account
   */
  createCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const customerData: CreateCustomerAccountDTO = req.body;
      const customer = await this.customerService.createCustomer(customerData);
      res.status(201).json({ data: customer });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/customers/:id
   * Update an existing customer account
   */
  updateCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const updateData: UpdateCustomerAccountDTO = req.body;
      const customer = await this.customerService.updateCustomer(id, updateData);
      res.status(200).json({ data: customer });
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/customers/:id
   * Delete a customer account
   */
  deleteCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.customerService.deleteCustomer(id);
      res.status(200).json({ message: 'Customer account deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}

