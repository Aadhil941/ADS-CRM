import { test, expect } from '@playwright/test';
import { request } from '@playwright/test';
import { CustomerListPage, CustomerFormModal, CustomerViewModal, ToastHelper, ConfirmationDialog } from '../helpers/page-objects';
import { ApiHelper } from '../helpers/test-setup';
import { validCustomerData, minimalCustomerData, updateCustomerData, generateUniqueEmail } from '../fixtures/test-data';

test.describe('Customer CRUD Workflows', () => {
  let apiHelper: ApiHelper;
  let customerListPage: CustomerListPage;
  let formModal: CustomerFormModal;
  let viewModal: CustomerViewModal;
  let toastHelper: ToastHelper;
  let confirmationDialog: ConfirmationDialog;
  let createdCustomerId: string | null = null;
  let createdCustomerEmail: string;

  test.beforeEach(async ({ page, request: apiRequest }) => {
    apiHelper = new ApiHelper(apiRequest);
    customerListPage = new CustomerListPage(page);
    formModal = new CustomerFormModal(page);
    viewModal = new CustomerViewModal(page);
    toastHelper = new ToastHelper(page);
    confirmationDialog = new ConfirmationDialog(page);

    // Cleanup test data before each test
    await apiHelper.cleanupTestCustomers();

    // Navigate to the application
    await customerListPage.goto();
  });

  test.afterEach(async () => {
    // Cleanup created customer after each test
    if (createdCustomerId) {
      await apiHelper.deleteCustomer(createdCustomerId);
      createdCustomerId = null;
    }
  });

  test('should create a new customer with all fields', async ({ page }) => {
    createdCustomerEmail = generateUniqueEmail('crud-full');
    const customerData = { ...validCustomerData, email: createdCustomerEmail };

    // Click Add New Account button
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Verify it's create mode
    expect(await formModal.isCreateMode()).toBe(true);

    // Fill form with all fields
    await formModal.fillForm(customerData);

    // Submit form
    await formModal.submit();

    // Wait for success toast
    await toastHelper.waitForSuccessToast('created successfully');

    // Verify customer appears in the list
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // Verify customer data in table
    const row = await customerListPage.getCustomerRow(createdCustomerEmail);
    await expect(row.getByText(customerData.first_name)).toBeVisible();
    await expect(row.getByText(customerData.last_name)).toBeVisible();
    await expect(row.getByText(customerData.email)).toBeVisible();
  });

  test('should create a new customer with minimal required fields', async ({ page }) => {
    createdCustomerEmail = generateUniqueEmail('crud-minimal');
    const customerData = { ...minimalCustomerData, email: createdCustomerEmail };

    // Click Add New Account button
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Fill only required fields
    await formModal.fillForm(customerData);

    // Submit form
    await formModal.submit();

    // Wait for success toast
    await toastHelper.waitForSuccessToast('created successfully');

    // Verify customer appears in the list
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);
  });

  test('should read and display customer list', async ({ page }) => {
    // Create a test customer via API
    const customerData = { ...validCustomerData, email: generateUniqueEmail('read-test') };
    const response = await apiHelper.createCustomer(customerData);
    createdCustomerId = response.data.account_id;
    createdCustomerEmail = customerData.email;

    // Refresh page to see the customer
    await customerListPage.goto();

    // Verify customer appears in table
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // Verify table structure
    await expect(customerListPage.customerTable).toBeVisible();
    const customerCount = await customerListPage.getCustomerCount();
    expect(customerCount).toBeGreaterThan(0);
  });

  test('should view customer details in modal', async ({ page }) => {
    // Create a test customer via API
    const customerData = { ...validCustomerData, email: generateUniqueEmail('view-test') };
    const response = await apiHelper.createCustomer(customerData);
    createdCustomerId = response.data.account_id;
    createdCustomerEmail = customerData.email;

    // Refresh page
    await customerListPage.goto();
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // Click view button
    await customerListPage.clickViewButton(createdCustomerEmail);
    await viewModal.waitForModal();

    // Verify customer details are displayed
    await expect(viewModal.hasText(customerData.first_name)).resolves.toBe(true);
    await expect(viewModal.hasText(customerData.last_name)).resolves.toBe(true);
    await expect(viewModal.hasText(customerData.email)).resolves.toBe(true);

    // Close modal
    await viewModal.close();
    await expect(viewModal.modal).not.toBeVisible();
  });

  test('should update an existing customer', async ({ page }) => {
    // Create a test customer via API
    const customerData = { ...validCustomerData, email: generateUniqueEmail('update-test') };
    const response = await apiHelper.createCustomer(customerData);
    createdCustomerId = response.data.account_id;
    createdCustomerEmail = customerData.email;

    // Refresh page
    await customerListPage.goto();
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // Click edit button
    await customerListPage.clickEditButton(createdCustomerEmail);
    await formModal.waitForModal();

    // Verify it's edit mode
    expect(await formModal.isEditMode()).toBe(true);

    // Update form fields
    const updatedData = {
      first_name: updateCustomerData.first_name!,
      last_name: updateCustomerData.last_name!,
      phone_number: updateCustomerData.phone_number,
      city: updateCustomerData.city,
      state: updateCustomerData.state,
    };
    await formModal.fillForm(updatedData);

    // Submit form
    await formModal.submit();

    // Wait for success toast
    await toastHelper.waitForSuccessToast('updated successfully');

    // Verify updated data appears in the list
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);
    const row = await customerListPage.getCustomerRow(createdCustomerEmail);
    await expect(row.getByText(updatedData.first_name!)).toBeVisible();
  });

  test('should delete a customer with confirmation', async ({ page }) => {
    // Create a test customer via API
    const customerData = { ...validCustomerData, email: generateUniqueEmail('delete-test') };
    const response = await apiHelper.createCustomer(customerData);
    createdCustomerId = response.data.account_id;
    createdCustomerEmail = customerData.email;

    // Refresh page
    await customerListPage.goto();
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // Click delete button
    await customerListPage.clickDeleteButton(createdCustomerEmail);

    // Wait for confirmation dialog
    await confirmationDialog.waitForDialog();

    // Confirm deletion
    await confirmationDialog.confirm();

    // Wait for success toast
    await toastHelper.waitForSuccessToast('deleted successfully');

    // Verify customer is removed from list
    await customerListPage.waitForCustomerToDisappear(createdCustomerEmail);

    // Reset createdCustomerId since it's deleted
    createdCustomerId = null;
  });

  test('should cancel delete operation', async ({ page }) => {
    // Create a test customer via API
    const customerData = { ...validCustomerData, email: generateUniqueEmail('cancel-delete-test') };
    const response = await apiHelper.createCustomer(customerData);
    createdCustomerId = response.data.account_id;
    createdCustomerEmail = customerData.email;

    // Refresh page
    await customerListPage.goto();
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // Click delete button
    await customerListPage.clickDeleteButton(createdCustomerEmail);

    // Wait for confirmation dialog
    await confirmationDialog.waitForDialog();

    // Cancel deletion
    await confirmationDialog.cancel();

    // Verify customer still exists in list
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);
  });

  test('should complete full CRUD cycle', async ({ page }) => {
    // CREATE
    createdCustomerEmail = generateUniqueEmail('full-cycle');
    const customerData = { ...validCustomerData, email: createdCustomerEmail };

    await customerListPage.clickAddButton();
    await formModal.waitForModal();
    await formModal.fillForm(customerData);
    await formModal.submit();
    await toastHelper.waitForSuccessToast('created successfully');
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // READ - View details
    await customerListPage.clickViewButton(createdCustomerEmail);
    await viewModal.waitForModal();
    await expect(viewModal.hasText(customerData.first_name)).resolves.toBe(true);
    await viewModal.close();

    // UPDATE
    await customerListPage.clickEditButton(createdCustomerEmail);
    await formModal.waitForModal();
    await formModal.fillForm({ first_name: 'Updated Name' });
    await formModal.submit();
    await toastHelper.waitForSuccessToast('updated successfully');
    await customerListPage.waitForCustomerToAppear(createdCustomerEmail);

    // DELETE
    await customerListPage.clickDeleteButton(createdCustomerEmail);
    await confirmationDialog.waitForDialog();
    await confirmationDialog.confirm();
    await toastHelper.waitForSuccessToast('deleted successfully');
    await customerListPage.waitForCustomerToDisappear(createdCustomerEmail);

    createdCustomerId = null;
  });
});

