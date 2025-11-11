import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ServiceError } from '../services/CustomerService';

/**
 * Custom error response interface
 */
export interface ErrorResponse {
  error: {
    message: string;
    code?: string;
    statusCode: number;
  };
}

/**
 * Error handling middleware
 * Handles ServiceError and other errors
 */
export const errorHandler = (
  err: Error | ServiceError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ServiceError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        code: err.code,
        statusCode: err.statusCode,
      },
    } as ErrorResponse);
    return;
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: {
        message: err.message,
        statusCode: 400,
      },
    } as ErrorResponse);
    return;
  }

  // Handle unknown errors
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: {
      message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
      statusCode: 500,
    },
  } as ErrorResponse);
};

/**
 * Validation middleware
 * Checks express-validator results and returns errors if validation fails
 */
export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      error: {
        message: 'Validation failed',
        statusCode: 400,
        details: errors.array(),
      },
    });
    return;
  }
  next();
};

/**
 * Request logging middleware
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  next();
};

