import DOMPurify from 'isomorphic-dompurify';

// Input sanitization utilities
export function sanitizeInput(input: any): string {
  if (typeof input !== 'string') {
    input = String(input);
  }
  
  // Remove potential XSS and injection attempts
  return DOMPurify.sanitize(input, { 
    ALLOWED_TAGS: [], 
    ALLOWED_ATTR: [] 
  }).trim();
}

export function sanitizeForLog(input: any): string {
  if (typeof input === 'string') {
    return input.replace(/[\r\n]/g, ' ').substring(0, 200);
  }
  return JSON.stringify(input).replace(/[\r\n]/g, ' ').substring(0, 200);
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateId(id: string): boolean {
  // Basic UUID validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id) || /^[a-zA-Z0-9_-]+$/.test(id);
}

export function sanitizeSearchQuery(query: string): string {
  // Remove SQL injection attempts and limit length
  return query
    .replace(/['"`;\\]/g, '')
    .replace(/\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b/gi, '')
    .trim()
    .substring(0, 100);
}

export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}