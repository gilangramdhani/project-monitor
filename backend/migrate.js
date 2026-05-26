const db = require('./db');

(async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS project_milestones (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      tipe ENUM('po_order','kirim_barang','awal_kerja','akhir_kerja','integrasi') NOT NULL,
      tanggal_selesai DATE,
      catatan TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_project_milestone (project_id, tipe),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);
  console.log('project_milestones created');

  await db.query(`
    CREATE TABLE IF NOT EXISTS po_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      nama_barang VARCHAR(200) NOT NULL,
      tanggal_order DATE,
      keterangan TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);
  console.log('po_items created');
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
