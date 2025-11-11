import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { CustomerRepository } from '../CustomerRepository';
import { CustomerAccount, CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../../models/CustomerAccount';
import { MockFactory } from '../../__tests__/helpers/mockFactory';
import knex from '../../config/database';

// Mock the database module
vi.mock('../../config/database', () => {
  const mockKnex = vi.fn();
  mockKnex.fn = {
    now: vi.fn(() => new Date()),
  };
  return {
    default: mockKnex,
  };
});

describe('CustomerRepository', () => {
  let repository: CustomerRepository;
  let mockQueryBuilder: any;

  beforeEach(() => {
    repository = new CustomerRepository();
    mockQueryBuilder = {
      select: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      returning: vi.fn().mockReturnThis(),
      first: vi.fn(),
    };
    vi.mocked(knex).mockReturnValue(mockQueryBuilder as any);
    // Ensure knex.fn is available
    (knex as any).fn = {
      now: vi.fn(() => new Date()),
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return all customers ordered by date_created desc', async () => {
      // Arrange
      const mockCustomers = MockFactory.createCustomerAccounts(3);
      mockQueryBuilder.orderBy.mockResolvedValue(mockCustomers);

      // Act
      const result = await repository.findAll();

      // Assert
      expect(result).toEqual(mockCustomers);
      expect(knex).toHaveBeenCalledWith('customer_accounts');
      expect(mockQueryBuilder.select).toHaveBeenCalledWith('*');
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('date_created', 'desc');
    });

    it('should throw error when database query fails', async () => {
      // Arrange
      const error = new Error('Database connection failed');
      mockQueryBuilder.orderBy.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.findAll()).rejects.toThrow('Failed to fetch all customers');
      await expect(repository.findAll()).rejects.toThrow('Database connection failed');
    });
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      // Arrange
      const mockCustomer = MockFactory.createCustomerAccount();
      mockQueryBuilder.first.mockResolvedValue(mockCustomer);

      // Act
      const result = await repository.findById(mockCustomer.account_id);

      // Assert
      expect(result).toEqual(mockCustomer);
      expect(knex).toHaveBeenCalledWith('customer_accounts');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('account_id', mockCustomer.account_id);
      expect(mockQueryBuilder.first).toHaveBeenCalled();
    });

    it('should return null when customer not found', async () => {
      // Arrange
      mockQueryBuilder.first.mockResolvedValue(undefined);

      // Act
      const result = await repository.findById('non-existent-id');

      // Assert
      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      // Arrange
      const error = new Error('Database error');
      mockQueryBuilder.first.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.findById('some-id')).rejects.toThrow('Failed to fetch customer by ID');
      await expect(repository.findById('some-id')).rejects.toThrow('Database error');
    });
  });

  describe('findByEmail', () => {
    it('should return customer when found by email', async () => {
      // Arrange
      const mockCustomer = MockFactory.createCustomerAccount();
      mockQueryBuilder.first.mockResolvedValue(mockCustomer);

      // Act
      const result = await repository.findByEmail(mockCustomer.email);

      // Assert
      expect(result).toEqual(mockCustomer);
      expect(knex).toHaveBeenCalledWith('customer_accounts');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('email', mockCustomer.email);
      expect(mockQueryBuilder.first).toHaveBeenCalled();
    });

    it('should return null when customer not found by email', async () => {
      // Arrange
      mockQueryBuilder.first.mockResolvedValue(undefined);

      // Act
      const result = await repository.findByEmail('nonexistent@example.com');

      // Assert
      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      // Arrange
      const error = new Error('Database error');
      mockQueryBuilder.first.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.findByEmail('test@example.com')).rejects.toThrow('Failed to fetch customer by email');
      await expect(repository.findByEmail('test@example.com')).rejects.toThrow('Database error');
    });
  });

  describe('create', () => {
    it('should create customer successfully', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      const createdCustomer = MockFactory.createCustomerAccount(createDTO);
      mockQueryBuilder.returning.mockResolvedValue([createdCustomer]);

      // Act
      const result = await repository.create(createDTO);

      // Assert
      expect(result).toEqual(createdCustomer);
      expect(knex).toHaveBeenCalledWith('customer_accounts');
      expect(mockQueryBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          ...createDTO,
          date_created: expect.anything(),
        })
      );
      expect(mockQueryBuilder.returning).toHaveBeenCalledWith('*');
    });

    it('should include date_created in insert', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      const createdCustomer = MockFactory.createCustomerAccount(createDTO);
      mockQueryBuilder.returning.mockResolvedValue([createdCustomer]);

      // Act
      await repository.create(createDTO);

      // Assert
      const insertCall = mockQueryBuilder.insert.mock.calls[0][0];
      expect(insertCall.date_created).toBeDefined();
    });

    it('should throw error when database insert fails', async () => {
      // Arrange
      const createDTO = MockFactory.createCustomerDTO();
      const error = new Error('Unique constraint violation');
      mockQueryBuilder.returning.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.create(createDTO)).rejects.toThrow('Failed to create customer');
      await expect(repository.create(createDTO)).rejects.toThrow('Unique constraint violation');
    });
  });

  describe('update', () => {
    it('should update customer successfully', async () => {
      // Arrange
      const customerId = MockFactory.createCustomerAccount().account_id;
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      const updatedCustomer = MockFactory.createCustomerAccount({ ...updateDTO, account_id: customerId });
      mockQueryBuilder.returning.mockResolvedValue([updatedCustomer]);

      // Act
      const result = await repository.update(customerId, updateDTO);

      // Assert
      expect(result).toEqual(updatedCustomer);
      expect(knex).toHaveBeenCalledWith('customer_accounts');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('account_id', customerId);
      expect(mockQueryBuilder.update).toHaveBeenCalledWith(updateDTO);
      expect(mockQueryBuilder.returning).toHaveBeenCalledWith('*');
    });

    it('should return null when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      mockQueryBuilder.returning.mockResolvedValue([]);

      // Act
      const result = await repository.update(customerId, updateDTO);

      // Assert
      expect(result).toBeNull();
    });

    it('should throw error when database update fails', async () => {
      // Arrange
      const customerId = 'some-id';
      const updateDTO: UpdateCustomerAccountDTO = { first_name: 'Updated' };
      const error = new Error('Database error');
      mockQueryBuilder.returning.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.update(customerId, updateDTO)).rejects.toThrow('Failed to update customer');
      await expect(repository.update(customerId, updateDTO)).rejects.toThrow('Database error');
    });
  });

  describe('delete', () => {
    it('should delete customer successfully and return true', async () => {
      // Arrange
      const customerId = MockFactory.createCustomerAccount().account_id;
      mockQueryBuilder.delete.mockResolvedValue(1);

      // Act
      const result = await repository.delete(customerId);

      // Assert
      expect(result).toBe(true);
      expect(knex).toHaveBeenCalledWith('customer_accounts');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('account_id', customerId);
      expect(mockQueryBuilder.delete).toHaveBeenCalled();
    });

    it('should return false when customer not found', async () => {
      // Arrange
      const customerId = 'non-existent-id';
      mockQueryBuilder.delete.mockResolvedValue(0);

      // Act
      const result = await repository.delete(customerId);

      // Assert
      expect(result).toBe(false);
    });

    it('should throw error when database delete fails', async () => {
      // Arrange
      const customerId = 'some-id';
      const error = new Error('Database error');
      mockQueryBuilder.delete.mockRejectedValue(error);

      // Act & Assert
      await expect(repository.delete(customerId)).rejects.toThrow('Failed to delete customer');
      await expect(repository.delete(customerId)).rejects.toThrow('Database error');
    });
  });
});

