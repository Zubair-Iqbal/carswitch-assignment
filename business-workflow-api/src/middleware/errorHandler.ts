import { ErrorRequestHandler } from 'express';
import { BusinessServiceError } from '../services/businessService';
import { ApiResponse } from '../types';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof BusinessServiceError) {
    const body: ApiResponse = { success: false, error: err.message };
    res.status(err.statusCode).json(body);
    return;
  }

  console.error('[Unhandled Error]', err);
  const body: ApiResponse = { success: false, error: 'Internal server error' };
  res.status(500).json(body);
};
