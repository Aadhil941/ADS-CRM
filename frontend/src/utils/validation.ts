import { z } from 'zod';

/**
 * Zod schema for customer account form validation
 * Using refine to validate trimmed values before transformation
 * This ensures React Hook Form properly clears errors when values are entered
 */
export const customerAccountSchema = z.object({
  first_name: z
    .string()
    .refine((val) => val.trim().length > 0, {
      message: 'First name is required',
    })
    .refine((val) => val.trim().length <= 100, {
      message: 'First name must be less than 100 characters',
    })
    .transform((val) => val.trim()),
  last_name: z
    .string()
    .refine((val) => val.trim().length > 0, {
      message: 'Last name is required',
    })
    .refine((val) => val.trim().length <= 100, {
      message: 'Last name must be less than 100 characters',
    })
    .transform((val) => val.trim()),
  email: z
    .string()
    .refine((val) => val.trim().length > 0, {
      message: 'Email is required',
    })
    .refine((val) => {
      const trimmed = val.trim();
      return trimmed.length > 0 && z.string().email().safeParse(trimmed).success;
    }, {
      message: 'Invalid email format',
    })
    .refine((val) => val.trim().length <= 255, {
      message: 'Email must be less than 255 characters',
    })
    .transform((val) => val.trim().toLowerCase()),
  phone_number: z
    .string()
    .refine((val) => !val || val.trim().length <= 20, {
      message: 'Phone number must be less than 20 characters',
    })
    .transform((val) => val?.trim() || '')
    .optional()
    .or(z.literal('')),
  address: z
    .string()
    .refine((val) => !val || val.trim().length <= 500, {
      message: 'Address must be less than 500 characters',
    })
    .transform((val) => val?.trim() || '')
    .optional()
    .or(z.literal('')),
  city: z
    .string()
    .refine((val) => !val || val.trim().length <= 100, {
      message: 'City must be less than 100 characters',
    })
    .transform((val) => val?.trim() || '')
    .optional()
    .or(z.literal('')),
  state: z
    .string()
    .refine((val) => !val || val.trim().length <= 100, {
      message: 'State must be less than 100 characters',
    })
    .transform((val) => val?.trim() || '')
    .optional()
    .or(z.literal('')),
  country: z
    .string()
    .refine((val) => !val || val.trim().length <= 100, {
      message: 'Country must be less than 100 characters',
    })
    .transform((val) => val?.trim() || '')
    .optional()
    .or(z.literal('')),
});

export type CustomerAccountFormData = z.infer<typeof customerAccountSchema>;

