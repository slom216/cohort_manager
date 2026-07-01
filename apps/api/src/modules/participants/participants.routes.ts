import { Router } from 'express';
import { listParticipantsController } from './participants.controller.js';

export const participantsRouter = Router();

participantsRouter.get('/', listParticipantsController);
