-- ProjectPulse Database Schema
CREATE DATABASE IF NOT EXISTS projectpulse;
USE projectpulse;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Manager', 'Viewer') DEFAULT 'Viewer',
  status ENUM('Aktif', 'Nonaktif') DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_project VARCHAR(200) NOT NULL,
  klien VARCHAR(150) NOT NULL,
  tanggal_mulai DATE NOT NULL,
  tanggal_selesai DATE NOT NULL,
  status ENUM('Aktif', 'Selesai', 'Pending', 'Dibatalkan') DEFAULT 'Pending',
  nilai_kontrak DECIMAL(15,2) DEFAULT 0,
  progress INT DEFAULT 0,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Transactions table (financial data per project per month)
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  tipe ENUM('masuk', 'keluar') NOT NULL,
  jumlah DECIMAL(15,2) NOT NULL,
  keterangan VARCHAR(255),
  bulan INT NOT NULL,
  tahun INT NOT NULL,
  tanggal DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_file VARCHAR(255) NOT NULL,
  project_id INT NOT NULL,
  tipe ENUM('PDF', 'DOCX', 'IMG', 'XLSX', 'OTHER') DEFAULT 'OTHER',
  ukuran VARCHAR(20),
  tanggal_upload DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Seed Data: Users
-- Passwords are bcrypt hash of 'admin123'
INSERT INTO users (nama, email, password, role, status) VALUES
('Admin ProjectPulse', 'admin@projectpulse.com', '$2b$10$CNbPJl1mEB0V0g5LQqMFcu2OjLcg42i59RXziMXesMR25l5GIbFBu', 'Admin', 'Aktif'),
('Budi Santoso', 'budi@projectpulse.com', '$2b$10$CNbPJl1mEB0V0g5LQqMFcu2OjLcg42i59RXziMXesMR25l5GIbFBu', 'Manager', 'Aktif'),
('Siti Rahayu', 'siti@projectpulse.com', '$2b$10$CNbPJl1mEB0V0g5LQqMFcu2OjLcg42i59RXziMXesMR25l5GIbFBu', 'Viewer', 'Aktif'),
('Doni Pratama', 'doni@projectpulse.com', '$2b$10$CNbPJl1mEB0V0g5LQqMFcu2OjLcg42i59RXziMXesMR25l5GIbFBu', 'Manager', 'Nonaktif');

-- Seed Data: Projects
INSERT INTO projects (nama_project, klien, tanggal_mulai, tanggal_selesai, status, nilai_kontrak, progress, deskripsi) VALUES
('Sistem ERP Korporat', 'PT Maju Bersama', '2024-01-15', '2024-12-31', 'Aktif', 850000000, 72, 'Pengembangan sistem ERP terintegrasi untuk manajemen keuangan dan SDM'),
('Website E-Commerce', 'CV Belanja Online', '2024-03-01', '2024-08-31', 'Selesai', 120000000, 100, 'Pengembangan platform e-commerce dengan fitur lengkap'),
('Aplikasi Mobile Logistik', 'PT Cepat Kirim', '2024-04-10', '2025-01-31', 'Aktif', 450000000, 55, 'Aplikasi mobile untuk tracking pengiriman real-time'),
('Dashboard Analytics BI', 'Bank Digital Nusantara', '2024-02-20', '2024-07-30', 'Selesai', 200000000, 100, 'Business intelligence dashboard untuk analisis data nasabah'),
('Portal HR Terintegrasi', 'PT Sukses Makmur', '2024-06-01', '2025-03-31', 'Aktif', 320000000, 30, 'Portal manajemen SDM dengan modul absensi dan penggajian'),
('Infrastruktur Cloud Migration', 'PT Tech Innovate', '2024-05-15', '2024-11-30', 'Dibatalkan', 180000000, 25, 'Migrasi infrastruktur on-premise ke cloud AWS');

-- Seed Data: Transactions for Project 1 (ERP Korporat)
INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES
(1, 'masuk', 150000000, 'Termin 1 - DP', 1, 2024, '2024-01-20'),
(1, 'keluar', 45000000, 'Biaya server & infrastruktur', 1, 2024, '2024-01-25'),
(1, 'masuk', 120000000, 'Termin 2', 2, 2024, '2024-02-15'),
(1, 'keluar', 38000000, 'Gaji developer', 2, 2024, '2024-02-28'),
(1, 'masuk', 80000000, 'Termin 3', 3, 2024, '2024-03-20'),
(1, 'keluar', 52000000, 'Lisensi software', 3, 2024, '2024-03-25'),
(1, 'masuk', 100000000, 'Termin 4', 4, 2024, '2024-04-18'),
(1, 'keluar', 35000000, 'Biaya operasional', 4, 2024, '2024-04-28'),
(1, 'masuk', 90000000, 'Termin 5', 5, 2024, '2024-05-22'),
(1, 'keluar', 42000000, 'Testing & QA', 5, 2024, '2024-05-30'),
(1, 'masuk', 70000000, 'Termin 6', 6, 2024, '2024-06-15'),
(1, 'keluar', 30000000, 'Maintenance & support', 6, 2024, '2024-06-28');

-- Seed Data: Transactions for Project 2 (E-Commerce)
INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES
(2, 'masuk', 30000000, 'DP 25%', 3, 2024, '2024-03-05'),
(2, 'keluar', 12000000, 'Domain & hosting', 3, 2024, '2024-03-10'),
(2, 'masuk', 40000000, 'Termin 2', 4, 2024, '2024-04-01'),
(2, 'keluar', 18000000, 'Desain UI/UX', 4, 2024, '2024-04-15'),
(2, 'masuk', 25000000, 'Termin 3', 5, 2024, '2024-05-10'),
(2, 'keluar', 15000000, 'Pengembangan backend', 5, 2024, '2024-05-25'),
(2, 'masuk', 25000000, 'Pelunasan', 6, 2024, '2024-06-20'),
(2, 'keluar', 8000000, 'Deployment & testing', 6, 2024, '2024-06-28');

-- Seed Data: Transactions for Project 3 (Mobile Logistik)
INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES
(3, 'masuk', 90000000, 'DP 20%', 4, 2024, '2024-04-15'),
(3, 'keluar', 25000000, 'Riset & Analisis', 4, 2024, '2024-04-20'),
(3, 'masuk', 80000000, 'Termin 2', 5, 2024, '2024-05-20'),
(3, 'keluar', 45000000, 'Pengembangan iOS & Android', 5, 2024, '2024-05-30'),
(3, 'masuk', 70000000, 'Termin 3', 6, 2024, '2024-06-18'),
(3, 'keluar', 38000000, 'API integration', 6, 2024, '2024-06-25');

-- Seed Data: Transactions for Project 4 (BI Dashboard)
INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES
(4, 'masuk', 50000000, 'DP', 2, 2024, '2024-02-25'),
(4, 'keluar', 20000000, 'Data warehouse setup', 2, 2024, '2024-02-28'),
(4, 'masuk', 80000000, 'Termin 2', 4, 2024, '2024-04-10'),
(4, 'keluar', 35000000, 'Dashboard development', 4, 2024, '2024-04-20'),
(4, 'masuk', 70000000, 'Pelunasan', 6, 2024, '2024-06-30'),
(4, 'keluar', 22000000, 'Training & dokumentasi', 6, 2024, '2024-06-28');

-- Seed Data: Transactions for Project 5 (HR Portal)
INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES
(5, 'masuk', 64000000, 'DP 20%', 6, 2024, '2024-06-05'),
(5, 'keluar', 28000000, 'Analisis kebutuhan', 6, 2024, '2024-06-15');

-- Seed Data: Transactions for Project 6 (Cloud Migration)
INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES
(6, 'masuk', 45000000, 'DP', 5, 2024, '2024-05-20'),
(6, 'keluar', 30000000, 'Audit infrastruktur', 5, 2024, '2024-05-28'),
(6, 'masuk', 30000000, 'Termin 2', 6, 2024, '2024-06-15'),
(6, 'keluar', 25000000, 'Biaya pembatalan', 6, 2024, '2024-06-30');

-- Seed Data: Documents
INSERT INTO documents (nama_file, project_id, tipe, ukuran, tanggal_upload) VALUES
('Proposal_ERP_Korporat.pdf', 1, 'PDF', '2.4 MB', '2024-01-10'),
('SRS_ERP_v2.docx', 1, 'DOCX', '1.8 MB', '2024-01-20'),
('Wireframe_ECommerce.pdf', 2, 'PDF', '5.1 MB', '2024-03-05'),
('Kontrak_Mobile_Logistik.pdf', 3, 'PDF', '890 KB', '2024-04-10'),
('Mockup_Mobile_App.img', 3, 'IMG', '3.2 MB', '2024-04-15'),
('BA_BI_Dashboard.docx', 4, 'DOCX', '2.1 MB', '2024-02-22'),
('Laporan_Final_BI.pdf', 4, 'PDF', '4.5 MB', '2024-07-01'),
('Spesifikasi_HR_Portal.pdf', 5, 'PDF', '1.9 MB', '2024-06-02');
