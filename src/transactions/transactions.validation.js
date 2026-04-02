import { z } from 'zod';

export const createTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1, "Category is required"),
  date: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid date format"),
  description: z.string().optional()
});

export const updateTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive").optional(),
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().min(1).optional(),
  date: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid date format").optional(),
  description: z.string().optional()
}).refine(data => Object.keys(data).length > 0, "At least one field must be provided for update");

export const queryParamsSchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  q: z.string().optional(),
  page: z.string().regex(/^\d+$/).optional().transform(Number),
  limit: z.string().regex(/^\d+$/).optional().transform(Number)
});

export const validateQuery = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.query);
    Object.keys(req.query).forEach(key => delete req.query[key]);
    Object.assign(req.query, parsed);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        details: error.errors.map(err => ({ field: err.path.join('.'), message: err.message }))
      });
    }
    next(error);
  }
};
