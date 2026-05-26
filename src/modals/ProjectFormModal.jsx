import React, { useState } from 'react';
import * as apiService from '../api';
import { Modal, FormInput, FormSelect, FormTextarea } from '../components/common';

const ProjectFormModal = ({ project, onClose, onSave }) => {
  const [form, setForm] = useState(project || {
    nama_project: '',
    klien: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    status: 'Pending',
    nilai_kontrak: '',
    progress: 0,
    deskripsi: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (project && project.id) {
        await apiService.updateProject(project.id, form);
      } else {
        await apiService.createProject(form);
      }
      onSave();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={project && project.id ? 'Edit Project' : 'Tambah Project Baru'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <FormInput
          label="Nama Project *"
          value={form.nama_project}
          onChange={e => setForm({ ...form, nama_project: e.target.value })}
          required
        />
        <FormInput
          label="Klien *"
          value={form.klien}
          onChange={e => setForm({ ...form, klien: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-2">
          <FormInput
            label="Tanggal Mulai *"
            type="date"
            value={form.tanggal_mulai ? form.tanggal_mulai.split('T')[0] : ''}
            onChange={e => setForm({ ...form, tanggal_mulai: e.target.value })}
            required
          />
          <FormInput
            label="Tanggal Selesai *"
            type="date"
            value={form.tanggal_selesai ? form.tanggal_selesai.split('T')[0] : ''}
            onChange={e => setForm({ ...form, tanggal_selesai: e.target.value })}
            required
          />
        </div>
        <FormSelect
          label="Status"
          value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}
        >
          <option>Pending</option>
          <option>Aktif</option>
          <option>Selesai</option>
          <option>Dibatalkan</option>
        </FormSelect>
        <FormInput
          label="Nilai Kontrak (Rp)"
          type="number"
          value={form.nilai_kontrak}
          onChange={e => setForm({ ...form, nilai_kontrak: e.target.value })}
        />
        <FormInput
          label="Progress (%)"
          type="number"
          min="0"
          max="100"
          value={form.progress}
          onChange={e => setForm({ ...form, progress: e.target.value })}
        />
        <FormTextarea
          label="Deskripsi"
          value={form.deskripsi}
          onChange={e => setForm({ ...form, deskripsi: e.target.value })}
        />
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm bg-[#21262d] text-gray-300 rounded-lg hover:bg-[#30363d]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 px-4 py-2 text-sm bg-[#00c9a7] text-[#0d1117] font-semibold rounded-lg hover:bg-[#00a88c] disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectFormModal;
