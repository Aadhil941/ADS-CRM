import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { CustomerController } from '../CustomerController';
import { CustomerService, ServiceError } from '../../services/CustomerService';
import { CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../../models/CustomerAccount';
import { MockFactory } from '../../__tests__/helpers/mockFactory';
import { TestUtils } from '../../__tests__/helpers/testUtils';

describe('CustomerController', () => {
  let controller: CustomerController;
  let mockService: CustomerService;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    // Create mock service
    mockService = {
      getAllCustomers: vi.fn(),
      getCustomerById: vi.fn(),
      createCustomer: vi.fn(),
      updateCustomer: vi.fn(),
      deleteCustomer: vi.fn(),
    } as unknown as CustomerService;

    controller = new CustomerController(mockService);

    // Create mock Express objects
    mockRequest = TestUtils.createMockRequest();
    mockResponse = TestUtils.createMockResponse();
    mockNext = TestUtils.createMockNext();
  });

  describe('getAllCustomers', () => {
    it('should return 200 with customers array on success', async () => {
      // Arrange
      const mockCustomers = MockFactory.createCustomerAccounts(3);
      vi.mocked(mockService.getAllCustomers).mockResolvedValue(mockCustomers);

      // Act
      await controller.getAllCustomers(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.getAllCustomers).toHaveBeenCalledOnce();
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({ data: mockCustomers });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with error when service fails', async () => {
      // Arrange
      const error = new ServiceError('Failed to fetch customers', 500);
      vi.mocked(mockService.getAllCustomers).mockRejectedValue(error);

      // Act
      await controller.getAllCustomers(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.getAllCustomers).toHaveBeenCalledOnce();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('getCustomerById', () => {
    it('should return 200 with customer data on success', async () => {
      // Arrange
      const mockCustomer = MockFactory.createCustomerAccount();
      mockRequest.params = { id: mockCustomer.account_id };
      vi.mocked(mockService.getCustomerById).mockResolvedValue(mockCustomer);

      // Act
      await controller.getCustomerById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.getCustomerById).toHaveBeenCalledWith(mockCustomer.account_id);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({ data: mockCustomer });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with error when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      mockRequest.params = { id: customerId };
      const error = new ServiceError('Customer not found', 404);
      vi.mocked(mockService.getCustomerById).mockRejectedValue(error);

      // Act
      await controller.getCustomerById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.getCustomerById).toHaveBeenCalledWith(customerId);
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should call next with error when service throws', async () => {
      // Arrange
      const customerId = 'some-id';
      mockRequest.params = { id: customerId };
      const error = new Error('Database error');
      vi.mocked(mockService.getCustomerById).mockRejectedValue(error);

      // Act
      await controller.getCustomerById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('createCustomer', () => {
    it('should return 201 with created customer on success', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      const createdCustomer = MockFactory.createCustomerAccount(createDTO);
      mockRequest.body = createDTO;
      vi.mocked(mockService.createCustomer).mockResolvedValue(createdCustomer);

      // Act
      await controller.createCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.createCustomer).toHaveBeenCalledWith(createDTO);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({ data: createdCustomer });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with error when validation fails', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({ first_name: '' });
      mockRequest.body = createDTO;
      const error = new ServiceError('First name is required', 400);
      vi.mocked(mockService.createCustomer).mockRejectedValue(error);

      // Act
      await controller.createCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.createCustomer).toHaveBeenCalledWith(createDTO);
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should call next with error when email already exists', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      mockRequest.body = createDTO;
      const error = new ServiceError('Email already exists', 409);
      vi.mocked(mockService.createCustomer).mockRejectedValue(error);

      // Act
      await controller.createCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('updateCustomer', () => {
    it('should return 200 with updated customer on success', async () => {
      // Arrange
      const customerId = MockFactory.createCustomerAccount().account_id;
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      const updatedCustomer = MockFactory.createCustomerAccount({ ...updateDTO, account_id: customerId });
      mockRequest.params = { id: customerId };
      mockRequest.body = updateDTO;
      vi.mocked(mockService.updateCustomer).mockResolvedValue(updatedCustomer);

      // Act
      await controller.updateCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.updateCustomer).toHaveBeenCalledWith(customerId, updateDTO);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({ data: updatedCustomer });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with error when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      mockRequest.params = { id: customerId };
      mockRequest.body = updateDTO;
      const error = new ServiceError('Customer not found', 404);
      vi.mocked(mockService.updateCustomer).mockRejectedValue(error);

      // Act
      await controller.updateCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.updateCustomer).toHaveBeenCalledWith(customerId, updateDTO);
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should call next with error when validation fails', async () => {
      // Arrange
      const customerId = 'some-id';
      const updateDTO: UpdateCustomerAccountDTO = { email: 'invalid-email' };
      mockRequest.params = { id: customerId };
      mockRequest.body = updateDTO;
      const error = new ServiceError('Invalid email format', 400);
      vi.mocked(mockService.updateCustomer).mockRejectedValue(error);

      // Act
      await controller.updateCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('deleteCustomer', () => {
    it('should return 200 with success message on successful deletion', async () => {
      // Arrange
      const customerId = MockFactory.createCustomerAccount().account_id;
      mockRequest.params = { id: customerId };
      vi.mocked(mockService.deleteCustomer).mockResolvedValue(true);

      // Act
      await controller.deleteCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.deleteCustomer).toHaveBeenCalledWith(customerId);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Customer account deleted successfully',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should call next with error when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      mockRequest.params = { id: customerId };
      const error = new ServiceError('Customer not found', 404);
      vi.mocked(mockService.deleteCustomer).mockRejectedValue(error);

      // Act
      await controller.deleteCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockService.deleteCustomer).toHaveBeenCalledWith(customerId);
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should call next with error when deletion fails', async () => {
      // Arrange
      const customerId = 'some-id';
      mockRequest.params = { id: customerId };
      const error = new Error('Database error');
      vi.mocked(mockService.deleteCustomer).mockRejectedValue(error);

      // Act
      await controller.deleteCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });
});

