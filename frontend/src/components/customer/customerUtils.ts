/**
 * Utility functions for customer components
 */

/**
 * Formats a date string for detailed display (e.g., in modals)
 * @param dateString - ISO date string
 * @returns Formatted date string with long month name
 */
export const formatDateDetailed = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Formats a date string for table display (compact format)
 * @param dateString - ISO date string
 * @returns Formatted date string with short month name
 */
export const formatDateTable = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

