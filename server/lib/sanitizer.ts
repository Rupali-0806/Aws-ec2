import DOMPurify from 'isomorphic-dompurify';

export function sanitizeInput(input: string): string {
  if (!input || typeof input !== 'string') return '';
  return DOMPurify.sanitize(input.trim());
}

export function sanitizeForLog(input: string): string {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/[\r\n\t]/g, ' ').substring(0, 200);
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function sanitizeSearchQuery(query: string): string {
  if (!query || typeof query !== 'string') return '';
  return query.replace(/[<>'"&]/g, '').trim().substring(0, 100);
}