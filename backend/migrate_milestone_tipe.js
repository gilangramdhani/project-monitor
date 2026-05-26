const db = require('./db');

async function migrate() {
  // Add milestone_tipe column (links each progress entry to a milestone)
  const [cols] = await db.query(`SHOW COLUMNS FROM project_progress LIKE 'milestone_tipe'`);
  if (cols.length === 0) {
    await db.query(`ALTER TABLE project_progress ADD COLUMN milestone_tipe VARCHAR(20) NOT NULL DEFAULT ''`);
    console.log('Column milestone_tipe added');
  } else {
    console.log('Column milestone_tipe already exists – skipped');
  }

  // Drop old unique key and replace with one that includes milestone_tipe
  try {
    await db.query(`ALTER TABLE project_progress DROP INDEX uq_pp`);
    console.log('Old unique index dropped');
  } catch { console.log('Index uq_pp not found – skipped drop'); }

  try {
    await db.query(`ALTER TABLE project_progress ADD UNIQUE KEY uq_pp (project_id, bulan, milestone_tipe)`);
    console.log('New unique index (project_id, bulan, milestone_tipe) created');
  } catch (e) { console.log('Index already exists:', e.message); }

  console.log('Migration complete');
  process.exit(0);
}

migrate().catch(e => { console.error(e.message); process.exit(1); });
