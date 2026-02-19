import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * cn() combines clsx (conditional classes) with tailwind-merge (removes conflicts).
 *
 * Example:
 *   cn("px-4 py-2", isActive && "bg-blue-500", "px-8")
 *   → "py-2 bg-blue-500 px-8"  (px-4 is overridden by px-8)
 *
 * This is the standard utility in every modern React project.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as currency
 * @example formatCurrency(29.99) → "$29.99"
 */
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Generate a URL-friendly slug from a string
 * @example generateSlug("Hello World!") → "hello-world"
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '') // Remove special chars
    .replace(/\s+/g, '-') // Replace spaces with dashes
    .replace(/-+/g, '-') // Remove consecutive dashes
    .trim();
}

/**
 * Truncate text to a max length with ellipsis
 * @example truncate("Long text here", 8) → "Long tex..."
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}
