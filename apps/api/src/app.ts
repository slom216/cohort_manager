import express from 'express';
import cors from 'cors';
import { cohortHealthRouter } from './modules/cohortHealth/cohortHealth.routes.js';
import { groupHealthRouter } from './modules/groupHealth/groupHealth.routes.js';
import { participantsRouter } from './modules/participants/participants.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/cohorts', cohortHealthRouter);
app.use('/api/cohorts/:cohortId/groups', groupHealthRouter);
app.use('/api/participants', participantsRouter);

app.use(errorHandler);
