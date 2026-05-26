const db = require('./db');

async function migrate() {
  // Expand bulan column from VARCHAR(7) → VARCHAR(10) to support YYYY-MM-DD format
  await db.query(`
    ALTER TABLE project_progress
    MODIFY COLUMN bulan VARCHAR(10) NOT NULL
  `);
  console.log('Column bulan expanded to VARCHAR(10)');

  // Add keterangan column if it doesn't exist yet
  const [cols] = await db.query(`SHOW COLUMNS FROM project_progress LIKE 'keterangan'`);
  if (cols.length === 0) {
    await db.query(`ALTER TABLE project_progress ADD COLUMN keterangan TEXT`);
    console.log('Column keterangan added');
  } else {
    console.log('Column keterangan already exists – skipped');
  }

  console.log('Migration complete');
  process.exit(0);
}

migrate().catch(e => { console.error(e.message); process.exit(1); });
