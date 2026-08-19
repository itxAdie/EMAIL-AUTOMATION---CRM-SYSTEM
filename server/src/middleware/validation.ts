import { Request, Response, NextFunction } from 'express';
import { body, query, validationResult } from 'express-validator';

export function handleValidationErrors(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: errors.array(),
      },
    });
    return;
  }
  next();
}

export const validateEmail = [
  body('sender').isEmail().withMessage('Valid sender email is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('body').notEmpty().withMessage('Body is required'),
  handleValidationErrors,
];

export const validateCustomer = [
  body('name').notEmpty().withMessage('Name is required'),
  handleValidationErrors,
];

export const validateLead = [
  body('title').notEmpty().withMessage('Title is required'),
  body('customer').isMongoId().withMessage('Valid customer ID is required'),
  handleValidationErrors,
];

export const validateQuotation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('customer').isMongoId().withMessage('Valid customer ID is required'),
  handleValidationErrors,
];

export const validateKnowledgeDocument = [
  body('title').notEmpty().withMessage('Title is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('content').notEmpty().withMessage('Content is required'),
  handleValidationErrors,
];

export const paginationQuery = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  handleValidationErrors,
];
