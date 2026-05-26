import React, { useState, useEffect, useCallback } from 'react';
import { Plus, FileText, Download, Edit2, Trash2 } from 'lucide-react';
import * as apiService from '../api';
import { formatDate } from '../utils/helpers';
import DocFormModal from '../modals/DocFormModal';

const TIPE_COLORS = {
  PDF:   'text-red-400 bg-red-900/30',
  DOCX:  'text-blue-400 bg-blue-900/30',
  IMG:   'text-green-400 bg-green-900/30',
  XLSX:  'text-emerald-400 bg-emerald-900/30',
  OTHER: 'text-gray-400 bg-gray-700/30',
};

const DocumentasiPage = ({ showToast }) => {
  const [docs, setDocs]                 = useState([]);
  const [projects, setProjects]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [projectFilter, setProjectFilter] = useState('');
  const [showForm, setShowForm]         = useState(false);
  const [editDoc, setEditDoc]           = useState(null);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, projRes] = await Promise.all([
        apiService.getDocuments(projectFilter ? { project_id: projectFilter } : {}),
        apiService.getProjects(),
      ]);
      setDocs(docsRes.data);
      setProjects(projRes.data);
    } catch {
      showToast('Gagal memuat dokumen', 'error');
    } finally {
      setLoading(false);
    }
  }, [projectFilter, showToast]);

  useEffect(() => { loadDocs(); }, [loadDocs]);

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus dokumen ini?')) return;
    try {
      await apiService.deleteDocument(id);
      showToast('Dokumen dihapus', 'success');
      loadDocs();
    } catch {
      showToast('Gagal menghapus dokumen', 'error');
    }
  };

  return (
    <div className="fade-in space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={projectFilter}
          onChange={e => setProjectFilter(e.target.value)}
          className="bg-[#161b22] border border-[#21262d] rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-[#00c9a7]"
        >
          <option value="">Semua Project</option>
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.nama_project}</option>
          ))}
        </select>
        <button
          onClick={() => { setEditDoc(null); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#00c9a7] text-[#0d1117] text-sm font-semibold rounded-lg hover:bg-[#00a88c] transition-colors ml-auto"
        >
          <Plus size={15} /> Upload Dokumen
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#21262d] text-gray-400 bg-[#0d1117]/30">
                <th className="text-left px-4 py-3">Nama File</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Project</th>
                <th className="text-left px-4 py-3">Tipe</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Ukuran</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Tanggal</th>
                <th className="text-center px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Memuat...</td></tr>
              ) : docs.map((d, i) => (
                <tr
                  key={d.id}
                  className={`border-b border-[#21262d]/50 hover:bg-[#1c2128] transition-colors ${i % 2 === 0 ? '' : 'bg-[#0d1117]/20'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-gray-500 flex-shrink-0" />
                      <span className="text-white">{d.nama_file}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{d.nama_project}</td>
                  <td className="px-4 py-3">
                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${TIPE_COLORS[d.tipe] || TIPE_COLORS.OTHER}`}>
                      {d.tipe}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 hidden sm:table-cell">{d.ukuran}</td>
                  <td className="px-4 py-3 text-gray-400 hidden lg:table-cell">{formatDate(d.tanggal_upload)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button className="text-gray-400 hover:text-[#00c9a7]"><Download size={13} /></button>
                      <button
                        onClick={() => { setEditDoc(d); setShowForm(true); }}
                        className="text-gray-400 hover:text-amber-400"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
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
        <DocFormModal
          doc={editDoc}
          projects={projects}
          onClose={() => setShowForm(false)}
          onSave={() => {
            setShowForm(false);
            showToast(editDoc ? 'Dokumen diperbarui' : 'Dokumen ditambahkan', 'success');
            loadDocs();
          }}
        />
      )}
    </div>
  );
};

export default DocumentasiPage;
