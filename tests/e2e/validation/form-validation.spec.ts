import { test, expect } from '@playwright/test';
import { CustomerListPage, CustomerFormModal, ToastHelper } from '../helpers/page-objects';
import { ApiHelper } from '../helpers/test-setup';
import { invalidCustomerData, generateUniqueEmail } from '../fixtures/test-data';

test.describe('Form Validation Scenarios', () => {
  let customerListPage: CustomerListPage;
  let formModal: CustomerFormModal;
  let toastHelper: ToastHelper;
  let apiHelper: ApiHelper;

  test.beforeEach(async ({ page, request: apiRequest }) => {
    apiHelper = new ApiHelper(apiRequest);
    customerListPage = new CustomerListPage(page);
    formModal = new CustomerFormModal(page);
    toastHelper = new ToastHelper(page);

    // Cleanup test data
    await apiHelper.cleanupTestCustomers();

    // Navigate to the application
    await customerListPage.goto();
  });

  test('should validate required fields - first name', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Try to submit empty form
    await formModal.submit();

    // Wait for validation errors to appear (React Hook Form validates on submit)
    await page.waitForTimeout(1000);

    // Check for first name error
    const firstNameError = await formModal.getErrorMessage('first_name');
    expect(firstNameError).toBeTruthy();
    // Error should contain "required" or be non-empty
    if (firstNameError) {
      expect(firstNameError.toLowerCase()).toMatch(/required|first name/i);
    }
  });

  test('should validate required fields - last name', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Fill only first name
    await formModal.fillForm({ first_name: 'John' });

    // Try to submit
    await formModal.submit();

    // Check for last name error
    const lastNameError = await formModal.getErrorMessage('last_name');
    expect(lastNameError).toContain('required');
  });

  test('should validate required fields - email', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Fill first and last name
    await formModal.fillForm({
      first_name: 'John',
      last_name: 'Doe',
    });

    // Try to submit
    await formModal.submit();

    // Check for email error
    const emailError = await formModal.getErrorMessage('email');
    expect(emailError).toContain('required');
  });

  test('should validate email format', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Fill form with invalid email
    await formModal.fillForm({
      first_name: 'John',
      last_name: 'Doe',
      email: invalidCustomerData.invalidEmail.email,
    });

    // Blur email field to trigger validation
    await formModal.emailInput.blur();

    // Check for email format error
    const emailError = await formModal.getErrorMessage('email');
    expect(emailError).toContain('email') || expect(emailError).toContain('invalid');
  });

  test('should validate email format - missing @', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    await formModal.fillForm({
      first_name: 'John',
      last_name: 'Doe',
      email: 'invalidemail.com',
    });

    await formModal.emailInput.blur();
    const emailError = await formModal.getErrorMessage('email');
    expect(emailError).toBeTruthy();
  });

  test('should validate email format - missing domain', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    await formModal.fillForm({
      first_name: 'John',
      last_name: 'Doe',
      email: 'invalid@',
    });

    await formModal.emailInput.blur();
    const emailError = await formModal.getErrorMessage('email');
    expect(emailError).toBeTruthy();
  });

  test('should validate field length - first name too long', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    await formModal.fillForm({
      first_name: invalidCustomerData.longFirstName.first_name,
      last_name: 'Doe',
      email: generateUniqueEmail('long-first'),
    });

    await formModal.firstNameInput.blur();
    const firstNameError = await formModal.getErrorMessage('first_name');
    expect(firstNameError).toContain('100') || expect(firstNameError).toContain('characters');
  });

  test('should validate field length - last name too long', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    await formModal.fillForm({
      first_name: 'John',
      last_name: invalidCustomerData.longLastName.last_name,
      email: generateUniqueEmail('long-last'),
    });

    await formModal.lastNameInput.blur();
    const lastNameError = await formModal.getErrorMessage('last_name');
    expect(lastNameError).toContain('100') || expect(lastNameError).toContain('characters');
  });

  test('should validate field length - email too long', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    await formModal.fillForm({
      first_name: 'John',
      last_name: 'Doe',
      email: invalidCustomerData.longEmail.email,
    });

    await formModal.emailInput.blur();
    const emailError = await formModal.getErrorMessage('email');
    expect(emailError).toContain('255') || expect(emailError).toContain('characters');
  });

  test('should trim whitespace from required fields', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Fill with whitespace
    const trimmedEmail = generateUniqueEmail('trimmed');
    await formModal.fillForm({
      first_name: invalidCustomerData.whitespaceOnly.first_name,
      last_name: invalidCustomerData.whitespaceOnly.last_name,
      email: `  ${trimmedEmail}  `,
    });

    // Submit form - should show validation errors for empty required fields
    await formModal.submit();

    // Check that validation errors appear
    const firstNameError = await formModal.getErrorMessage('first_name');
    expect(firstNameError).toBeTruthy();
  });

  test('should not allow empty form submission', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Try to submit without filling anything
    await formModal.submit();

    // Should have validation errors for all required fields
    const firstNameError = await formModal.getErrorMessage('first_name');
    const lastNameError = await formModal.getErrorMessage('last_name');
    const emailError = await formModal.getErrorMessage('email');

    expect(firstNameError).toBeTruthy();
    expect(lastNameError).toBeTruthy();
    expect(emailError).toBeTruthy();

    // Form should not close
    await expect(formModal.modal).toBeVisible();
  });

  test('should accept valid optional fields', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Fill form with valid required fields and optional fields
    const validEmail = generateUniqueEmail('optional-fields');
    await formModal.fillForm({
      first_name: 'John',
      last_name: 'Doe',
      email: validEmail,
      phone_number: '+1234567890',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      country: 'USA',
    });

    // Submit should succeed
    await formModal.submit();
    await toastHelper.waitForSuccessToast('created successfully');

    // Cleanup
    const customers = await apiHelper.getAllCustomers();
    const createdCustomer = customers.data.find((c: any) => c.email === validEmail);
    if (createdCustomer) {
      await apiHelper.deleteCustomer(createdCustomer.account_id);
    }
  });

  test('should validate on blur for required fields', async ({ page }) => {
    await customerListPage.clickAddButton();
    await formModal.waitForModal();

    // Focus and blur first name without entering value
    await formModal.firstNameInput.focus();
    await formModal.firstNameInput.blur();

    // Should show validation error
    const firstNameError = await formModal.getErrorMessage('first_name');
    expect(firstNameError).toBeTruthy();
  });
});

