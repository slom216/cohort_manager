import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

// Load .env from the monorepo root (3 levels up from apps/api/src)
dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../.env') });

import { app } from './app.js';

const port = process.env.PORT ?? 4000;

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
