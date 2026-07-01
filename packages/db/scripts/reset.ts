import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import { Client } from 'pg';

async function reset() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  console.log('Dropping all tables and types...');
  await client.query(`
    DROP TABLE IF EXISTS
      schema_migrations,
      coach_surveys,
      participant_surveys,
      attendance_records,
      sessions,
      participants,
      cohort_groups,
      cohorts,
      coaches
    CASCADE;
    DROP TYPE IF EXISTS
      cohort_format, participant_status, session_status,
      attendance_status, absence_type, survey_phase,
      absence_reason
    CASCADE;
  `);
  console.log('Reset complete.');
  console.log('Run "npm run db:migrate && npm run db:seed" to rebuild.');

  await client.end();
}

reset().catch((err) => {
  console.error(err);
  process.exit(1);
});
