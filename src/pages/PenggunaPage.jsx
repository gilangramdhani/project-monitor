import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import * as apiService from '../api';
import { RoleBadge } from '../components/common';
import UserFormModal from '../modals/UserFormModal';

const PenggunaPage = ({ showToast }) => {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getUsers();
      setUsers(res.data);
    } catch {
      showToast('Gagal memuat pengguna', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus pengguna ini?')) return;
    try {
      await apiService.deleteUser(id);
      showToast('Pengguna dihapus', 'success');
      loadUsers();
    } catch {
      showToast('Gagal menghapus pengguna', 'error');
    }
  };

  const handleToggle = async (id) => {
    try {
      await apiService.toggleUserStatus(id);
      showToast('Status diperbarui', 'success');
      loadUsers();
    } catch {
      showToast('Gagal mengubah status', 'error');
    }
  };

  return (
    <div className="fade-in space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => { setEditUser(null); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#00c9a7] text-[#0d1117] text-sm font-semibold rounded-lg hover:bg-[#00a88c] transition-colors"
        >
          <Plus size={15} /> Tambah Pengguna
        </button>
      </div>

      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#21262d] text-gray-400 bg-[#0d1117]/30">
                <th className="text-left px-4 py-3">No</th>
                <th className="text-left px-4 py-3">Nama</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Email</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Memuat...</td></tr>
              ) : users.map((u, i) => (
                <tr
                  key={u.id}
                  className={`border-b border-[#21262d]/50 hover:bg-[#1c2128] transition-colors ${i % 2 === 0 ? '' : 'bg-[#0d1117]/20'}`}
                >
                  <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 text-white font-medium">{u.nama}</td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{u.email}</td>
                  <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.status === 'Aktif'
                        ? 'bg-teal-900/40 text-teal-300 border border-teal-500/30'
                        : 'bg-gray-700/60 text-gray-400 border border-gray-600/30'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => { setEditUser(u); setShowForm(true); }}
                        className="text-gray-400 hover:text-amber-400"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleToggle(u.id)}
                        className={u.status === 'Aktif' ? 'text-gray-400 hover:text-amber-400' : 'text-gray-400 hover:text-teal-400'}
                      >
                        {u.status === 'Aktif' ? <X size={13} /> : <Check size={13} />}
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="text-gray-400 hover:text-red-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <UserFormModal
          user={editUser}
          onClose={() => setShowForm(false)}
          onSave={() => {
            setShowForm(false);
            showToast(editUser ? 'Pengguna diperbarui' : 'Pengguna ditambahkan', 'success');
            loadUsers();
          }}
        />
      )}
    </div>
  );
};

export default PenggunaPage;
