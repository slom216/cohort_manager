import type { Request, Response, NextFunction } from 'express';
import { getAllParticipants } from './participants.service.js';

export async function listParticipantsController(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const participants = await getAllParticipants();
    res.json(participants);
  } catch (err) {
    next(err);
  }
}
