import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Eye, Edit2, Trash2, Search } from 'lucide-react';
import * as apiService from '../api';
import { formatRupiah, formatDate } from '../utils/helpers';
import { StatusBadge } from '../components/common';
import ProjectFormModal from '../modals/ProjectFormModal';

const ProjectsPage = ({ showToast, onProjectClick }) => {
  const [projects, setProjects]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch]           = useState('');
  const [showForm, setShowForm]       = useState(false);
  const [editProject, setEditProject] = useState(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getProjects({
        status: statusFilter || undefined,
        search: search     || undefined,
      });
      setProjects(res.data);
    } catch {
      showToast('Gagal memuat projects', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Hapus project ini? Semua transaksi terkait juga akan dihapus.')) return;
    try {
      await apiService.deleteProject(id);
      showToast('Project dihapus', 'success');
      loadProjects();
    } catch {
      showToast('Gagal menghapus project', 'error');
    }
  };

  return (
    <div className="fade-in space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari project atau klien..."
            className="w-full bg-[#161b22] border border-[#21262d] rounded-lg pl-8 pr-3 py-2 text-sm text-white focus:outline-none focus:border-[#00c9a7]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="bg-[#161b22] border border-[#21262d] rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-[#00c9a7]"
        >
          <option value="">Semua Status</option>
          <option>Aktif</option>
          <option>Selesai</option>
          <option>Pending</option>
          <option>Dibatalkan</option>
        </select>
        <button
          onClick={() => { setEditProject(null); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#00c9a7] text-[#0d1117] text-sm font-semibold rounded-lg hover:bg-[#00a88c] transition-colors"
        >
          <Plus size={15} /> Tambah Project
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#21262d] text-gray-400 bg-[#0d1117]/30">
                <th className="text-left px-4 py-3">ID</th>
                <th className="text-left px-4 py-3">Nama Project</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Klien</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Mulai</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Selesai</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3 hidden xl:table-cell">Nilai Kontrak</th>
                <th className="text-left px-4 py-3">Progress</th>
                <th className="text-center px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-10 text-gray-500">Memuat...</td></tr>
              ) : projects.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-gray-500">Tidak ada project ditemukan</td></tr>
              ) : projects.map((p, i) => (
                <tr
                  key={p.id}
                  onClick={() => onProjectClick(p.id)}
                  className={`border-b border-[#21262d]/50 hover:bg-[#1c2128] transition-colors cursor-pointer ${i % 2 === 0 ? '' : 'bg-[#0d1117]/20'}`}
                >
                  <td className="px-4 py-3 text-gray-500">#{p.id}</td>
                  <td className="px-4 py-3 text-[#00c9a7] font-medium max-w-[160px] truncate">{p.nama_project}</td>
                  <td className="px-4 py-3 text-gray-300 hidden md:table-cell">{p.klien}</td>
                  <td className="px-4 py-3 text-gray-400 hidden lg:table-cell">{formatDate(p.tanggal_mulai)}</td>
                  <td className="px-4 py-3 text-gray-400 hidden lg:table-cell">{formatDate(p.tanggal_selesai)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-gray-300 hidden xl:table-cell">{formatRupiah(p.nilai_kontrak)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-14 h-1.5 bg-[#21262d] rounded-full">
                        <div className="h-full rounded-full bg-[#00c9a7]" style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className="text-gray-400">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onProjectClick(p.id)}
                        title="Dashboard"
                        className="text-gray-400 hover:text-[#00c9a7]"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditProject(p); setShowForm(true); }}
                        title="Edit"
                        className="text-gray-400 hover:text-amber-400"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={(e) => handleDelete(p.id, e)}
                        title="Hapus"
                        className="text-gray-400 hover:text-red-400"
                      >
                        <Trash2 size={14} />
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
        <ProjectFormModal
          project={editProject}
          onClose={() => setShowForm(false)}
          onSave={() => {
            setShowForm(false);
            showToast(editProject ? 'Project diperbarui' : 'Project ditambahkan', 'success');
            loadProjects();
          }}
        />
      )}
    </div>
  );
};

export default ProjectsPage;
