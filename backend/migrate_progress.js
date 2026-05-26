const db = require('./db');

async function migrate() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS project_progress (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      bulan VARCHAR(7) NOT NULL,
      rencana DECIMAL(5,2),
      aktual DECIMAL(5,2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_pp (project_id, bulan),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);
  console.log('Table project_progress created/verified OK');
  process.exit(0);
}

migrate().catch(e => { console.error(e.message); process.exit(1); });
