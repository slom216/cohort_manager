import type { Request, Response, NextFunction } from 'express';
import { param, validationResult } from 'express-validator';
import { getGroupHealthDetail } from './groupHealth.service.js';

export const validateGroupParams = [
  param('cohortId')
    .matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    .withMessage('cohortId must be a valid UUID'),
  param('groupId')
    .matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    .withMessage('groupId must be a valid UUID'),
];

export async function groupHealthController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const detail = await getGroupHealthDetail(req.params.cohortId, req.params.groupId);
    if (!detail) {
      res.status(404).json({ error: 'Group not found' });
      return;
    }
    res.json(detail);
  } catch (err) {
    next(err);
  }
}
