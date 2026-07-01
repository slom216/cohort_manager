import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import fs from 'fs';
import { Client } from 'pg';

async function seed() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const seedFile = path.resolve(__dirname, '../seed/seed.sql');
  const sql = fs.readFileSync(seedFile, 'utf-8');

  console.log('Running seed...');
  await client.query(sql);
  console.log('Seed complete.');

  await client.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
