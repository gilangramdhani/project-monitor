import React, { useState } from 'react';
import * as apiService from '../api';
import { Modal, FormInput, FormSelect } from '../components/common';

const DocFormModal = ({ doc, projects, onClose, onSave }) => {
  const [form, setForm] = useState(doc || {
    nama_file: '',
    project_id: '',
    tipe: 'PDF',
    ukuran: '',
    tanggal_upload: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (doc && doc.id) {
        await apiService.updateDocument(doc.id, form);
      } else {
        await apiService.createDocument(form);
      }
      onSave();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={doc && doc.id ? 'Edit Dokumen' : 'Upload Dokumen'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <FormInput
          label="Nama File *"
          value={form.nama_file}
          onChange={e => setForm({ ...form, nama_file: e.target.value })}
          required
        />
        <FormSelect
          label="Project *"
          value={form.project_id}
          onChange={e => setForm({ ...form, project_id: e.target.value })}
        >
          <option value="">-- Pilih Project --</option>
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.nama_project}</option>
          ))}
        </FormSelect>
        <FormSelect
          label="Tipe File"
          value={form.tipe}
          onChange={e => setForm({ ...form, tipe: e.target.value })}
        >
          <option>PDF</option>
          <option>DOCX</option>
          <option>IMG</option>
          <option>XLSX</option>
          <option>OTHER</option>
        </FormSelect>
        <FormInput
          label="Ukuran (contoh: 2.4 MB)"
          value={form.ukuran}
          onChange={e => setForm({ ...form, ukuran: e.target.value })}
        />
        <FormInput
          label="Tanggal Upload *"
          type="date"
          value={form.tanggal_upload ? form.tanggal_upload.split('T')[0] : ''}
          onChange={e => setForm({ ...form, tanggal_upload: e.target.value })}
          required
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

export default DocFormModal;
