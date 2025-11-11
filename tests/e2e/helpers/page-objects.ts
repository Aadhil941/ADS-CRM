import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model for Customer List Page
 */
export class CustomerListPage {
  readonly page: Page;
  readonly addButton: Locator;
  readonly customerTable: Locator;
  readonly emptyState: Locator;
  readonly loadingSpinner: Locator;
  readonly errorDisplay: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addButton = page.getByRole('button', { name: /add new account/i });
    this.customerTable = page.locator('table');
    this.emptyState = page.getByText(/no customer accounts found/i);
    this.loadingSpinner = page.getByText(/loading customer accounts/i);
    this.errorDisplay = page.locator('[role="alert"]').or(page.getByText(/error/i));
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async clickAddButton() {
    await this.addButton.click();
  }

  async getCustomerRow(email: string) {
    return this.page.locator('tr').filter({ hasText: email });
  }

  async getCustomerCount(): Promise<number> {
    const rows = await this.page.locator('tbody tr').count();
    return rows;
  }

  async clickViewButton(email: string) {
    const row = await this.getCustomerRow(email);
    await row.getByRole('button', { name: 'View customer' }).click();
  }

  async clickEditButton(email: string) {
    const row = await this.getCustomerRow(email);
    await row.getByRole('button', { name: 'Edit customer' }).click();
  }

  async clickDeleteButton(email: string) {
    const row = await this.getCustomerRow(email);
    await row.getByRole('button', { name: 'Delete customer' }).click();
  }

  async waitForCustomerToAppear(email: string) {
    await expect(this.page.getByText(email)).toBeVisible({ timeout: 10000 });
  }

  async waitForCustomerToDisappear(email: string) {
    await expect(this.page.getByText(email)).not.toBeVisible({ timeout: 10000 });
  }
}

/**
 * Page Object Model for Customer Form Modal
 */
export class CustomerFormModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly countryInput: Locator;
  readonly cancelButton: Locator;
  readonly submitButton: Locator;
  readonly title: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator('[role="dialog"]');
    this.firstNameInput = page.getByLabel(/first name/i);
    this.lastNameInput = page.getByLabel(/last name/i);
    this.emailInput = page.getByLabel(/email/i);
    this.phoneInput = page.getByLabel(/phone number/i);
    this.addressInput = page.getByLabel(/address/i);
    this.cityInput = page.getByLabel(/city/i);
    this.stateInput = page.getByLabel(/state/i);
    this.countryInput = page.getByLabel(/country/i);
    this.cancelButton = page.getByRole('button', { name: /cancel/i });
    this.submitButton = page.getByRole('button', { name: /create|update/i });
    this.title = page.locator('[role="dialog"] h6, [role="dialog"] h2');
  }

  async waitForModal() {
    await expect(this.modal).toBeVisible();
  }

  async fillForm(data: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone_number?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  }) {
    if (data.first_name) await this.firstNameInput.fill(data.first_name);
    if (data.last_name) await this.lastNameInput.fill(data.last_name);
    if (data.email) await this.emailInput.fill(data.email);
    if (data.phone_number) await this.phoneInput.fill(data.phone_number);
    if (data.address) await this.addressInput.fill(data.address);
    if (data.city) await this.cityInput.fill(data.city);
    if (data.state) await this.stateInput.fill(data.state);
    if (data.country) await this.countryInput.fill(data.country);
  }

  async submit() {
    await this.submitButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async getErrorMessage(fieldName: string): Promise<string | null> {
    const field = this.getFieldByName(fieldName);
    
    // Wait a bit for validation to appear
    await this.page.waitForTimeout(500);
    
    // Material-UI TextField helper text structure:
    // The helper text is rendered as a p element with class MuiFormHelperText-root
    // When there's an error, it has class Mui-error
    // It's typically within the same Grid item as the TextField
    
    // Get the Grid item container (parent of the TextField)
    const gridItem = field.locator('xpath=ancestor::div[contains(@class, "MuiGrid-item")]');
    
    // Look for helper text with error class within the same Grid item
    const errorHelper = gridItem.locator('.MuiFormHelperText-root.Mui-error');
    
    try {
      const isVisible = await errorHelper.isVisible({ timeout: 2000 });
      if (isVisible) {
        const text = await errorHelper.textContent();
        if (text && text.trim() && text.trim() !== ' ') {
          return text.trim();
        }
      }
    } catch {
      // Try alternative: find all error helpers and check which one is closest
    }
    
    // Fallback: find all error messages and return the first one
    // This is less precise but more reliable
    const allErrors = this.page.locator('.MuiFormHelperText-root.Mui-error');
    const count = await allErrors.count();
    if (count > 0) {
      const firstError = allErrors.first();
      if (await firstError.isVisible()) {
        const text = await firstError.textContent();
        if (text && text.trim() && text.trim() !== ' ') {
          return text.trim();
        }
      }
    }
    
    return null;
  }

  private getFieldByName(fieldName: string): Locator {
    const fieldMap: Record<string, Locator> = {
      first_name: this.firstNameInput,
      last_name: this.lastNameInput,
      email: this.emailInput,
      phone_number: this.phoneInput,
      address: this.addressInput,
      city: this.cityInput,
      state: this.stateInput,
      country: this.countryInput,
    };
    return fieldMap[fieldName] || this.firstNameInput;
  }

  async isCreateMode(): Promise<boolean> {
    const title = await this.title.textContent();
    return title?.toLowerCase().includes('create') || false;
  }

  async isEditMode(): Promise<boolean> {
    const title = await this.title.textContent();
    return title?.toLowerCase().includes('edit') || false;
  }
}

/**
 * Page Object Model for Customer View Modal
 */
export class CustomerViewModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator('[role="dialog"]');
    this.closeButton = page.getByRole('button', { name: /close/i });
  }

  async waitForModal() {
    await expect(this.modal).toBeVisible();
  }

  async close() {
    await this.closeButton.click();
  }

  async getCustomerDetails(): Promise<Record<string, string>> {
    const details: Record<string, string> = {};
    const textContent = await this.modal.textContent();
    // Extract details from modal text
    if (textContent) {
      const lines = textContent.split('\n').map(l => l.trim()).filter(l => l);
      // Parse account details from modal structure
      // This is a simplified parser - adjust based on actual modal structure
      details.content = textContent;
    }
    return details;
  }

  async hasText(text: string): Promise<boolean> {
    return await this.modal.getByText(text).isVisible();
  }
}

/**
 * Helper for toast notifications
 */
export class ToastHelper {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async waitForSuccessToast(message?: string) {
    const toast = this.page.locator('.Toastify__toast--success');
    await expect(toast).toBeVisible({ timeout: 5000 });
    if (message) {
      await expect(toast.getByText(message)).toBeVisible();
    }
  }

  async waitForErrorToast(message?: string) {
    const toast = this.page.locator('.Toastify__toast--error');
    await expect(toast).toBeVisible({ timeout: 5000 });
    if (message) {
      await expect(toast.getByText(message)).toBeVisible();
    }
  }

  async getToastMessage(): Promise<string | null> {
    const toast = this.page.locator('.Toastify__toast').first();
    if (await toast.isVisible()) {
      return await toast.textContent();
    }
    return null;
  }
}

/**
 * Helper for confirmation dialogs
 */
export class ConfirmationDialog {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async confirm() {
    // react-confirm-alert uses button with text "Delete"
    await this.page.getByRole('button', { name: /^Delete$/i }).click();
  }

  async cancel() {
    // react-confirm-alert uses button with text "Cancel"
    await this.page.getByRole('button', { name: /^Cancel$/i }).click();
  }

  async waitForDialog() {
    await expect(this.page.getByText(/confirm delete|are you sure/i)).toBeVisible({ timeout: 5000 });
  }
}

