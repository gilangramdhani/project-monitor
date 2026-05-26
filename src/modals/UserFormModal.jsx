import React, { useState } from 'react';
import * as apiService from '../api';
import { Modal, FormInput, FormSelect } from '../components/common';

const UserFormModal = ({ user, onClose, onSave }) => {
  const [form, setForm] = useState(
    user
      ? { ...user, password: '' }
      : { nama: '', email: '', password: '', role: 'Viewer', status: 'Aktif' }
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (user && user.id) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await apiService.updateUser(user.id, payload);
      } else {
        await apiService.createUser(form);
      }
      onSave();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={user && user.id ? 'Edit Pengguna' : 'Tambah Pengguna'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <FormInput
          label="Nama *"
          value={form.nama}
          onChange={e => setForm({ ...form, nama: e.target.value })}
          required
        />
        <FormInput
          label="Email *"
          type="email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          required
        />
        <FormInput
          label={user && user.id ? 'Password (kosongkan jika tidak diubah)' : 'Password *'}
          type="password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          required={!(user && user.id)}
        />
        <FormSelect
          label="Role"
          value={form.role}
          onChange={e => setForm({ ...form, role: e.target.value })}
        >
          <option>Admin</option>
          <option>Manager</option>
          <option>Viewer</option>
        </FormSelect>
        <FormSelect
          label="Status"
          value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}
        >
          <option>Aktif</option>
          <option>Nonaktif</option>
        </FormSelect>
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

export default UserFormModal;
