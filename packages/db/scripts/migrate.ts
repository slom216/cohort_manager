import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load .env from monorepo root (3 levels up from packages/db/scripts)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import fs from 'fs';
import { Client } from 'pg';

async function migrate() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  // Ensure the migration tracking table exists before checking anything else
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    TEXT        PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const migrationsDir = path.resolve(__dirname, '../migrations');
  const files = fs.readdirSync(migrationsDir).sort();

  for (const file of files) {
    if (!file.endsWith('.sql')) continue;

    const { rows } = await client.query(
      'SELECT 1 FROM schema_migrations WHERE version = $1',
      [file],
    );
    if (rows.length > 0) {
      console.log(`  Skipping : ${file} (already applied)`);
      continue;
    }

    console.log(`Running migration: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');

    // Wrap each migration in a transaction so a partial failure rolls back cleanly
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`  Done     : ${file}`);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    }
  }

  await client.end();
  console.log('All migrations applied.');
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
