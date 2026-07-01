import { Router } from 'express';
import { groupHealthController, validateGroupParams } from './groupHealth.controller.js';

export const groupHealthRouter = Router({ mergeParams: true });

groupHealthRouter.get(
  '/:groupId',
  validateGroupParams,
  groupHealthController,
);
