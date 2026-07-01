import { Router } from 'express';
import {
  cohortHealthController,
  listCohortsController,
  validateCohortId,
} from './cohortHealth.controller.js';

export const cohortHealthRouter = Router();

cohortHealthRouter.get('/', listCohortsController);

cohortHealthRouter.get(
  '/:cohortId/health-snapshot',
  validateCohortId,
  cohortHealthController,
);
