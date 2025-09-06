import DOMPurify from 'isomorphic-dompurify';

// Input sanitization for XSS prevention
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  return DOMPurify.sanitize(input.trim());
};

// Log sanitization to prevent log injection
export const sanitizeForLog = (input: any): string => {
  if (typeof input !== 'string') {
    input = JSON.stringify(input);
  }
  return input.replace(/[\r\n\t]/g, ' ').substring(0, 1000);
};

// SQL/NoSQL injection prevention
export const validateId = (id: any): string => {
  if (!id) throw new Error('Invalid ID');
  const sanitized = String(id).replace(/[^a-zA-Z0-9-_]/g, '');
  if (!sanitized) throw new Error('Invalid ID format');
  return sanitized;
};

// Email validation
export const validateEmail = (email: string): string => {
  const sanitized = sanitizeInput(email);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(sanitized)) throw new Error('Invalid email format');
  return sanitized;
};

// Authorization middleware
export const requireAuth = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Authorization required' });
  }
  // Add your JWT verification logic here
  next();
};

// Admin authorization middleware
export const requireAdmin = (req: any, res: any, next: any) => {
  requireAuth(req, res, () => {
    // Add admin role check logic here
    if (!req.user?.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  });
};