import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CustomerService, ServiceError } from '../CustomerService';
import { ICustomerRepository } from '../../repositories/CustomerRepository';
import { CustomerAccount, CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../../models/CustomerAccount';
import { MockFactory } from '../../__tests__/helpers/mockFactory';

describe('CustomerService', () => {
  let customerService: CustomerService;
  let mockRepository: ICustomerRepository;

  beforeEach(() => {
    // Create a mock repository
    mockRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByEmail: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    customerService = new CustomerService(mockRepository);
  });

  describe('getAllCustomers', () => {
    it('should return all customers successfully', async () => {
      // Arrange
      const mockCustomers = MockFactory.createCustomerAccounts(3);
      vi.mocked(mockRepository.findAll).mockResolvedValue(mockCustomers);

      // Act
      const result = await customerService.getAllCustomers();

      // Assert
      expect(result).toEqual(mockCustomers);
      expect(mockRepository.findAll).toHaveBeenCalledOnce();
    });

    it('should throw ServiceError when repository fails', async () => {
      // Arrange
      const error = new Error('Database connection failed');
      vi.mocked(mockRepository.findAll).mockRejectedValue(error);

      // Act & Assert
      await expect(customerService.getAllCustomers()).rejects.toThrow(ServiceError);
      await expect(customerService.getAllCustomers()).rejects.toThrow('Failed to retrieve customers');
    });
  });

  describe('getCustomerById', () => {
    it('should return customer when found', async () => {
      // Arrange
      const mockCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findById).mockResolvedValue(mockCustomer);

      // Act
      const result = await customerService.getCustomerById(mockCustomer.account_id);

      // Assert
      expect(result).toEqual(mockCustomer);
      expect(mockRepository.findById).toHaveBeenCalledWith(mockCustomer.account_id);
    });

    it('should throw ServiceError when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      vi.mocked(mockRepository.findById).mockResolvedValue(null);

      // Act & Assert
      await expect(customerService.getCustomerById(customerId)).rejects.toThrow(ServiceError);
      await expect(customerService.getCustomerById(customerId)).rejects.toThrow('not found');
    });

    it('should throw ServiceError when repository fails', async () => {
      // Arrange
      const error = new Error('Database error');
      vi.mocked(mockRepository.findById).mockRejectedValue(error);

      // Act & Assert
      await expect(customerService.getCustomerById('some-id')).rejects.toThrow(ServiceError);
    });
  });

  describe('createCustomer', () => {
    it('should create customer successfully with valid data', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      const createdCustomer = MockFactory.createCustomerAccount({
        ...createDTO,
        email: createDTO.email.toLowerCase(),
      });
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.create).mockResolvedValue(createdCustomer);

      // Act
      const result = await customerService.createCustomer(createDTO);

      // Assert
      expect(result).toEqual(createdCustomer);
      expect(mockRepository.findByEmail).toHaveBeenCalledWith(createDTO.email);
      expect(mockRepository.create).toHaveBeenCalled();
    });

    it('should trim and normalize email to lowercase', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({
        email: 'TEST@EXAMPLE.COM',
        first_name: '  John  ',
        last_name: '  Doe  ',
      });
      const createdCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.create).mockResolvedValue(createdCustomer);

      // Act
      await customerService.createCustomer(createDTO);

      // Assert
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          first_name: 'John',
          last_name: 'Doe',
        })
      );
    });

    it('should throw ServiceError when first_name is missing', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({ first_name: '' });

      // Act & Assert
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow(ServiceError);
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow('First name is required');
    });

    it('should throw ServiceError when first_name is only whitespace', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({ first_name: '   ' });

      // Act & Assert
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow(ServiceError);
    });

    it('should throw ServiceError when last_name is missing', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({ last_name: '' });

      // Act & Assert
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow(ServiceError);
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow('Last name is required');
    });

    it('should throw ServiceError when email is missing', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({ email: '' });

      // Act & Assert
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow(ServiceError);
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow('Email is required');
    });

    it('should throw ServiceError when email format is invalid', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({ email: 'invalid-email' });

      // Act & Assert
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow(ServiceError);
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow('Invalid email format');
    });

    it('should throw ServiceError when email already exists', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      const existingCustomer = MockFactory.createCustomerAccount({ email: createDTO.email });
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(existingCustomer);

      // Act & Assert
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow(ServiceError);
      await expect(customerService.createCustomer(createDTO)).rejects.toThrow('already exists');
    });

    it('should handle optional fields correctly', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({
        phone_number: '  +1234567890  ',
        address: '  123 Main St  ',
        city: '  New York  ',
        state: '  NY  ',
        country: '  USA  ',
      });
      const createdCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.create).mockResolvedValue(createdCustomer);

      // Act
      await customerService.createCustomer(createDTO);

      // Assert
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          phone_number: '+1234567890',
          address: '123 Main St',
          city: 'New York',
          state: 'NY',
          country: 'USA',
        })
      );
    });

    it('should convert empty optional fields to null', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO({
        phone_number: '',
        address: '',
        city: '',
        state: '',
        country: '',
      });
      const createdCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.create).mockResolvedValue(createdCustomer);

      // Act
      await customerService.createCustomer(createDTO);

      // Assert
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          phone_number: null,
          address: null,
          city: null,
          state: null,
          country: null,
        })
      );
    });
  });

  describe('updateCustomer', () => {
    it('should update customer successfully with valid data', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      const updatedCustomer = MockFactory.createCustomerAccount({ ...existingCustomer, ...updateDTO });
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.update).mockResolvedValue(updatedCustomer);

      // Act
      const result = await customerService.updateCustomer(existingCustomer.account_id, updateDTO);

      // Assert
      expect(result).toEqual(updatedCustomer);
      expect(mockRepository.findById).toHaveBeenCalledWith(existingCustomer.account_id);
      expect(mockRepository.update).toHaveBeenCalled();
    });

    it('should throw ServiceError when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      vi.mocked(mockRepository.findById).mockResolvedValue(null);

      // Act & Assert
      await expect(customerService.updateCustomer(customerId, updateDTO)).rejects.toThrow(ServiceError);
      await expect(customerService.updateCustomer(customerId, updateDTO)).rejects.toThrow('not found');
    });

    it('should throw ServiceError when email format is invalid', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = { email: 'invalid-email' };
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);

      // Act & Assert
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow(ServiceError);
    });

    it('should throw ServiceError when email is empty string', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = { email: '   ' };
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);

      // Act & Assert
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow(ServiceError);
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow('Email cannot be empty');
    });

    it('should throw ServiceError when first_name is empty string', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = { first_name: '   ' };
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);

      // Act & Assert
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow(ServiceError);
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow('First name cannot be empty');
    });

    it('should throw ServiceError when last_name is empty string', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = { last_name: '   ' };
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);

      // Act & Assert
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow(ServiceError);
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow('Last name cannot be empty');
    });

    it('should throw ServiceError when email already exists', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = { email: 'existing@example.com' };
      const conflictingCustomer = MockFactory.createCustomerAccount({ email: 'existing@example.com' });
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(conflictingCustomer);

      // Act & Assert
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow(ServiceError);
      await expect(
        customerService.updateCustomer(existingCustomer.account_id, updateDTO)
      ).rejects.toThrow('already exists');
    });

    it('should not check email uniqueness when email is unchanged', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount({ email: 'test@example.com' });
      const updateDTO: UpdateCustomerAccountDTO = { email: 'test@example.com', first_name: 'Updated' };
      const updatedCustomer = MockFactory.createCustomerAccount({ ...existingCustomer, ...updateDTO });
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.update).mockResolvedValue(updatedCustomer);

      // Act
      await customerService.updateCustomer(existingCustomer.account_id, updateDTO);

      // Assert
      expect(mockRepository.findByEmail).not.toHaveBeenCalled();
    });

    it('should trim and normalize update data', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = {
        first_name: '  Updated  ',
        last_name: '  Name  ',
        email: 'UPDATED@EXAMPLE.COM',
        phone_number: '  +9876543210  ',
      };
      const updatedCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.update).mockResolvedValue(updatedCustomer);

      // Act
      await customerService.updateCustomer(existingCustomer.account_id, updateDTO);

      // Assert
      expect(mockRepository.update).toHaveBeenCalledWith(
        existingCustomer.account_id,
        expect.objectContaining({
          first_name: 'Updated',
          last_name: 'Name',
          email: 'updated@example.com',
          phone_number: '+9876543210',
        })
      );
    });

    it('should convert empty optional fields to null', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const updateDTO: UpdateCustomerAccountDTO = {
        phone_number: '',
        address: '',
        city: '',
        state: '',
        country: '',
      };
      const updatedCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.update).mockResolvedValue(updatedCustomer);

      // Act
      await customerService.updateCustomer(existingCustomer.account_id, updateDTO);

      // Assert
      expect(mockRepository.update).toHaveBeenCalledWith(
        existingCustomer.account_id,
        expect.objectContaining({
          phone_number: null,
          address: null,
          city: null,
          state: null,
          country: null,
        })
      );
    });
  });

  describe('deleteCustomer', () => {
    it('should delete customer successfully', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.delete).mockResolvedValue(true);

      // Act
      const result = await customerService.deleteCustomer(existingCustomer.account_id);

      // Assert
      expect(result).toBe(true);
      expect(mockRepository.findById).toHaveBeenCalledWith(existingCustomer.account_id);
      expect(mockRepository.delete).toHaveBeenCalledWith(existingCustomer.account_id);
    });

    it('should throw ServiceError when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      vi.mocked(mockRepository.findById).mockResolvedValue(null);

      // Act & Assert
      await expect(customerService.deleteCustomer(customerId)).rejects.toThrow(ServiceError);
      await expect(customerService.deleteCustomer(customerId)).rejects.toThrow('not found');
    });

    it('should throw ServiceError when delete fails', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.delete).mockResolvedValue(false);

      // Act & Assert
      await expect(customerService.deleteCustomer(existingCustomer.account_id)).rejects.toThrow(ServiceError);
      await expect(customerService.deleteCustomer(existingCustomer.account_id)).rejects.toThrow('Failed to delete');
    });

    it('should throw ServiceError when repository throws error', async () => {
      // Arrange
      const existingCustomer = MockFactory.createCustomerAccount();
      const error = new Error('Database error');
      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.delete).mockRejectedValue(error);

      // Act & Assert
      await expect(customerService.deleteCustomer(existingCustomer.account_id)).rejects.toThrow(ServiceError);
    });
  });
});

