import type { Request, Response, NextFunction } from 'express';
import { param, validationResult } from 'express-validator';
import { getCohortHealthSnapshot } from './cohortHealth.service.js';
import { listCohorts } from './cohortHealth.repository.js';

export async function listCohortsController(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const cohorts = await listCohorts();
    res.json(cohorts);
  } catch (err) {
    next(err);
  }
}

export const validateCohortId = [
  param('cohortId')
    .matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    .withMessage('cohortId must be a valid UUID'),
];

export async function cohortHealthController(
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
    const snapshot = await getCohortHealthSnapshot(req.params.cohortId);
    if (!snapshot) {
      res.status(404).json({ error: 'Cohort not found' });
      return;
    }
    res.json(snapshot);
  } catch (err) {
    next(err);
  }
}
