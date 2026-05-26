import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft, ArrowDownCircle, ArrowUpCircle, Plus,
  TrendingUp, TrendingDown, Wallet, Edit2, Trash2, Building2,
  CheckCircle2, ChevronDown, ChevronUp, Package,
  ShoppingCart, Truck, Hammer, Zap, RotateCcw, Activity,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, LineChart, Line, ReferenceLine,
} from 'recharts';
import * as apiService from '../api';
import { formatRupiah, formatDate, MONTH_NAMES } from '../utils/helpers';
import { StatusBadge, ChartTooltip } from '../components/common';
import TransactionFormModal from '../modals/TransactionFormModal';
import POItemFormModal from '../modals/POItemFormModal';

const MS_CONFIG = [
  { tipe: 'po_order',     label: 'PO - Order Barang',    bobot: 20, Icon: ShoppingCart, hasPOItems: true },
  { tipe: 'kirim_barang', label: 'Kirim Barang ke Site', bobot: 20, Icon: Truck },
  { tipe: 'awal_kerja',   label: 'Awal Pekerjaan',       bobot: 20, Icon: Hammer },
  { tipe: 'akhir_kerja',  label: 'Akhir Pekerjaan',      bobot: 20, Icon: CheckCircle2 },
  { tipe: 'integrasi',    label: 'Integrasi',            bobot: 20, Icon: Zap },
];

const ProjectDashboardPage = ({ projectId, onBack, showToast, onNameLoaded }) => {
  const [project, setProject]           = useState(null);
  const [summary, setSummary]           = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [chartData, setChartData]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [txFilter, setTxFilter]         = useState('semua');
  const [showTxForm, setShowTxForm]     = useState(false);
  const [txFormTipe, setTxFormTipe]     = useState('masuk');
  const [editTx, setEditTx]             = useState(null);
  const [activeChart, setActiveChart]   = useState('bar');

  const [milestones, setMilestones]         = useState([]);
  const [poItems, setPoItems]               = useState([]);
  const [expandedMS, setExpandedMS]         = useState(null);
  const [completingTipe, setCompletingTipe] = useState(null);
  const [completeDate, setCompleteDate]     = useState('');
  const [completeCatatan, setCompleteCatatan] = useState('');
  const [savingMS, setSavingMS]             = useState(false);
  const [showPOItemForm, setShowPOItemForm] = useState(false);
  const [editPOItem, setEditPOItem]         = useState(null);

  const [progressData, setProgressData]           = useState([]);
  const [progressForms, setProgressForms]         = useState({});
  const [savingProgressTipe, setSavingProgressTipe] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, sumRes, txRes, chartRes, msRes, pgRes] = await Promise.all([
        apiService.getProject(projectId),
        apiService.getProjectSummary(projectId),
        apiService.getTransactions({ project_id: projectId }),
        apiService.getChartData(projectId),
        apiService.getMilestones(projectId),
        apiService.getProgressData(projectId),
      ]);
      setProject(projRes.data);
      if (onNameLoaded) onNameLoaded(projRes.data.nama_project);
      setSummary(sumRes.data);
      setTransactions(txRes.data);
      setChartData(chartRes.data.map(d => ({
        name:   `${MONTH_NAMES[d.bulan - 1]} '${String(d.tahun).slice(2)}`,
        Masuk:  parseFloat(d.masuk)  / 1000000,
        Keluar: parseFloat(d.keluar) / 1000000,
        Saldo:  (parseFloat(d.masuk) - parseFloat(d.keluar)) / 1000000,
      })));
      setMilestones(msRes.data.milestones);
      setPoItems(msRes.data.poItems);
      setProgressData(pgRes.data);
    } catch {
      showToast('Gagal memuat data project', 'error');
    } finally {
      setLoading(false);
    }
  }, [projectId, showToast, onNameLoaded]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDeleteTx = async (id) => {
    if (!window.confirm('Hapus transaksi ini?')) return;
    try {
      await apiService.deleteTransaction(id);
      showToast('Transaksi dihapus', 'success');
      loadData();
    } catch {
      showToast('Gagal menghapus', 'error');
    }
  };

  const openAddForm = (tipe) => {
    setEditTx(null);
    setTxFormTipe(tipe);
    setShowTxForm(true);
  };

  const isMSDone  = (tipe) => milestones.some(m => m.tipe === tipe);
  const getMSDate = (tipe) => { const m = milestones.find(m => m.tipe === tipe); return m ? m.tanggal_selesai : null; };
  const progressPct = milestones.length * 20;

  const startCompleting = (tipe) => {
    setCompletingTipe(tipe);
    setCompleteDate(new Date().toISOString().slice(0, 10));
    setCompleteCatatan('');
  };

  const handleCompleteMilestone = async () => {
    setSavingMS(true);
    try {
      await apiService.completeMilestone(projectId, completingTipe, {
        tanggal_selesai: completeDate || null,
        catatan: completeCatatan || null,
      });
      showToast('Milestone ditandai selesai', 'success');
      setCompletingTipe(null);
      loadData();
    } catch {
      showToast('Gagal menyimpan milestone', 'error');
    } finally {
      setSavingMS(false);
    }
  };

  const handleUncompleteMilestone = async (tipe) => {
    if (!window.confirm('Batalkan milestone ini?')) return;
    try {
      await apiService.uncompleteMilestone(projectId, tipe);
      showToast('Milestone dibatalkan', 'success');
      loadData();
    } catch {
      showToast('Gagal membatalkan milestone', 'error');
    }
  };

  const reloadMS = async () => {
    const msRes = await apiService.getMilestones(projectId);
    setMilestones(msRes.data.milestones);
    setPoItems(msRes.data.poItems);
  };

  const handleSavePOItem = async (form) => {
    try {
      if (editPOItem) {
        await apiService.updatePOItem(projectId, editPOItem.id, form);
        showToast('Item PO diperbarui', 'success');
      } else {
        await apiService.createPOItem(projectId, form);
        showToast('Item PO ditambahkan', 'success');
      }
      setShowPOItemForm(false);
      setEditPOItem(null);
      reloadMS();
    } catch {
      showToast('Gagal menyimpan item PO', 'error');
    }
  };

  const handleSaveProgressData = async (milestoneTipe) => {
    const form = progressForms[milestoneTipe] || {};
    if (!form.tanggal) return;
    setSavingProgressTipe(milestoneTipe);
    try {
      await apiService.saveProgressData(projectId, {
        bulan:          form.tanggal,
        milestone_tipe: milestoneTipe,
        rencana:        form.rencana  !== '' && form.rencana  !== undefined ? Number(form.rencana)  : null,
        aktual:         form.aktual   !== '' && form.aktual   !== undefined ? Number(form.aktual)   : null,
        keterangan:     form.keterangan || null,
      });
      showToast('Data progress disimpan', 'success');
      setProgressForms(f => ({ ...f, [milestoneTipe]: { tanggal: '', rencana: '', aktual: '', keterangan: '' } }));
      loadData();
    } catch {
      showToast('Gagal menyimpan data progress', 'error');
    } finally {
      setSavingProgressTipe(null);
    }
  };

  const handleDeleteProgressData = async (id) => {
    if (!window.confirm('Hapus data progress ini?')) return;
    try {
      await apiService.deleteProgressData(projectId, id);
      showToast('Data dihapus', 'success');
      loadData();
    } catch {
      showToast('Gagal menghapus', 'error');
    }
  };

  const handleDeletePOItem = async (id) => {
    if (!window.confirm('Hapus item PO ini?')) return;
    try {
      await apiService.deletePOItem(projectId, id);
      showToast('Item PO dihapus', 'success');
      reloadMS();
    } catch {
      showToast('Gagal menghapus item PO', 'error');
    }
  };

  const filteredTx  = transactions.filter(t => txFilter === 'semua' || t.tipe === txFilter);
  const totalMasuk  = transactions.filter(t => t.tipe === 'masuk').reduce((a, b) => a + parseFloat(b.jumlah), 0);
  const totalKeluar = transactions.filter(t => t.tipe === 'keluar').reduce((a, b) => a + parseFloat(b.jumlah), 0);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-8 h-8 border-2 border-[#00c9a7] border-t-transparent rounded-full animate-spin" />
      <p className="text-gray-500 text-sm">Memuat data project...</p>
    </div>
  );
  if (!project) return null;

  // ── Progress vs Rencana chart ─────────────────────────────────────────
  const today     = new Date();
  const startDate = new Date(project.tanggal_mulai);
  const endDate   = new Date(project.tanggal_selesai);
  const totalDuration = endDate - startDate;
  const planAtToday = totalDuration > 0
    ? Math.round(Math.min(100, Math.max(0, (today - startDate) / totalDuration * 100)))
    : 0;
  const todayLabel = `${MONTH_NAMES[today.getMonth()].slice(0, 3)} '${String(today.getFullYear()).slice(2)}`;

  // Build lookup from manually entered progress data
  // Merge per month: keep the highest non-null value so null from other milestone entries
  // never overwrites a valid rencana/aktual that was already set.
  const manualLookup = {};
  progressData.forEach(d => {
    const [y, m] = d.bulan.split('-');
    const lbl  = `${MONTH_NAMES[parseInt(m, 10) - 1].slice(0, 3)} '${y.slice(2)}`;
    const prev = manualLookup[lbl] || { rencana: null, aktual: null };
    const mergeVal = (next, existing) => {
      const n = next !== null && next !== undefined ? parseFloat(next) : null;
      const e = existing !== null && existing !== undefined ? parseFloat(existing) : null;
      if (n !== null && e !== null) return Math.max(n, e);
      return n !== null ? n : e;
    };
    manualLookup[lbl] = {
      rencana: mergeVal(d.rencana, prev.rencana),
      aktual:  mergeVal(d.aktual,  prev.aktual),
    };
  });

  const progressChartData = (() => {
    if (totalDuration <= 0) return [];
    const lastMilestoneTs = milestones.length > 0
      ? Math.max(...milestones.filter(m => m.tanggal_selesai).map(m => new Date(m.tanggal_selesai).getTime()))
      : 0;
    const maxDate = new Date(Math.max(endDate.getTime(), today.getTime(), lastMilestoneTs));
    const points  = [];
    const cur     = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    const rangeEnd = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 1);
    while (cur < rangeEnd) {
      const elapsed  = Math.max(0, cur.getTime() - startDate.getTime());
      const autoRencana = Math.round(Math.min(100, Math.max(0, (elapsed / totalDuration) * 100)));
      const monthEnd = new Date(cur.getFullYear(), cur.getMonth() + 1, 0, 23, 59, 59);
      const completed = milestones.filter(m =>
        m.tanggal_selesai && new Date(m.tanggal_selesai) <= monthEnd
      ).length;
      const isCurrentOrPast = cur <= today;
      const label = `${MONTH_NAMES[cur.getMonth()].slice(0, 3)} '${String(cur.getFullYear()).slice(2)}`;
      const manual = manualLookup[label];
      points.push({
        name:    label,
        Rencana: manual?.rencana !== null && manual?.rencana !== undefined ? parseFloat(manual.rencana) : autoRencana,
        Aktual:  manual?.aktual  !== null && manual?.aktual  !== undefined ? parseFloat(manual.aktual)
                   : (isCurrentOrPast ? completed * 20 : undefined),
      });
      cur.setMonth(cur.getMonth() + 1);
    }
    return points;
  })();

  return (
    <div className="fade-in space-y-5">
      {/* Breadcrumb */}
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-400 hover:text-[#00c9a7] transition-colors group">
        <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Kembali ke Daftar Project
      </button>

      {/* Project Header */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-5">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00c9a7]/10 border border-[#00c9a7]/20 flex items-center justify-center flex-shrink-0">
              <Building2 size={18} className="text-[#00c9a7]" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base">{project.nama_project}</h2>
              <p className="text-gray-400 text-xs mt-0.5">{project.klien}</p>
            </div>
          </div>
          <StatusBadge status={project.status} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-[#0d1117]/50 rounded-lg p-3">
            <p className="text-gray-500 text-xs mb-1">Tanggal Mulai</p>
            <p className="text-white text-xs font-medium">{formatDate(project.tanggal_mulai)}</p>
          </div>
          <div className="bg-[#0d1117]/50 rounded-lg p-3">
            <p className="text-gray-500 text-xs mb-1">Tanggal Selesai</p>
            <p className="text-white text-xs font-medium">{formatDate(project.tanggal_selesai)}</p>
          </div>
          <div className="bg-[#0d1117]/50 rounded-lg p-3">
            <p className="text-gray-500 text-xs mb-1">Nilai Kontrak</p>
            <p className="text-[#00c9a7] text-xs font-bold">{formatRupiah(project.nilai_kontrak)}</p>
          </div>
          <div className="bg-[#0d1117]/50 rounded-lg p-3">
            <p className="text-gray-500 text-xs mb-1">Progress Aktual</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex-1 h-1.5 bg-[#21262d] rounded-full">
                <div className="h-full rounded-full bg-[#00c9a7] transition-all duration-500" style={{ width: `${progressPct}%` }} />
              </div>
              <span className="text-white text-xs font-semibold">{progressPct}%</span>
            </div>
          </div>
        </div>
        {project.deskripsi && (
          <p className="text-gray-400 text-xs mt-3 pt-3 border-t border-[#21262d]">{project.deskripsi}</p>
        )}
      </div>

      {/* ═══ PROGRESS MILESTONE ═══════════════════════════════════════════════ */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        {/* Header bar */}
        <div className="px-5 py-4 border-b border-[#21262d] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package size={15} className="text-[#00c9a7]" />
            <h3 className="text-sm font-semibold text-white">Progress Aktual Milestone</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {MS_CONFIG.map(ms => (
                <div key={ms.tipe} className={`w-5 h-1.5 rounded-full transition-colors ${isMSDone(ms.tipe) ? 'bg-[#00c9a7]' : 'bg-[#21262d]'}`} title={ms.label} />
              ))}
            </div>
            <span className="text-xs font-bold text-[#00c9a7] ml-1">{progressPct}%</span>
          </div>
        </div>

        {/* Step rows */}
        <div className="divide-y divide-[#21262d]">
          {MS_CONFIG.map((ms, idx) => {
            const done       = isMSDone(ms.tipe);
            const doneDate   = getMSDate(ms.tipe);
            const isExpanded = expandedMS === ms.tipe;
            const isCompleting = completingTipe === ms.tipe;
            const { Icon }   = ms;

            return (
              <div key={ms.tipe} className={done ? 'bg-[#00c9a7]/5' : ''}>
                {/* Clickable header row */}
                <div
                  className="flex items-center gap-3 px-5 py-3.5 cursor-pointer hover:bg-[#1c2128] transition-colors"
                  onClick={() => setExpandedMS(isExpanded ? null : ms.tipe)}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border text-xs font-bold ${done ? 'bg-[#00c9a7] border-[#00c9a7] text-[#0d1117]' : 'bg-[#0d1117] border-[#21262d] text-gray-500'}`}>
                    {done ? '✓' : idx + 1}
                  </div>
                  <Icon size={15} className={done ? 'text-[#00c9a7]' : 'text-gray-500'} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold ${done ? 'text-white' : 'text-gray-400'}`}>{ms.label}</p>
                    <p className="text-gray-600 text-xs mt-0.5">
                      {done && doneDate ? `Selesai: ${formatDate(doneDate)}` : 'Belum selesai'}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold flex-shrink-0 border ${done ? 'bg-[#00c9a7]/20 text-[#00c9a7] border-[#00c9a7]/30' : 'bg-[#21262d] text-gray-500 border-[#21262d]'}`}>
                    {ms.bobot}%
                  </span>
                  {isExpanded ? <ChevronUp size={14} className="text-gray-500 flex-shrink-0" /> : <ChevronDown size={14} className="text-gray-500 flex-shrink-0" />}
                </div>

                {/* Expanded panel */}
                {isExpanded && (
                  <div className="px-5 pb-4 border-t border-[#21262d]/60 bg-[#0d1117]/30">

                    {/* PO Items table (only for po_order) */}
                    {ms.hasPOItems && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs text-gray-400 font-medium">Daftar Item PO</p>
                          {!done && (
                            <button
                              onClick={() => { setEditPOItem(null); setShowPOItemForm(true); }}
                              className="flex items-center gap-1 px-2.5 py-1 bg-[#00c9a7]/10 text-[#00c9a7] text-xs rounded-lg border border-[#00c9a7]/30 hover:bg-[#00c9a7]/20"
                            >
                              <Plus size={11} /> Tambah Item
                            </button>
                          )}
                        </div>
                        {poItems.length === 0 ? (
                          <p className="text-gray-600 text-xs italic py-2">Belum ada item. Tambahkan barang yang perlu di-order.</p>
                        ) : (
                          <table className="w-full text-xs mb-2">
                            <thead>
                              <tr className="text-gray-500 border-b border-[#21262d]">
                                <th className="text-left py-1.5 pr-3">Nama Barang</th>
                                <th className="text-left py-1.5 pr-3">Tgl Order</th>
                                <th className="text-left py-1.5 pr-3 hidden sm:table-cell">Keterangan</th>
                                {!done && <th className="text-center py-1.5 w-14">Aksi</th>}
                              </tr>
                            </thead>
                            <tbody>
                              {poItems.map((item, i) => (
                                <tr key={item.id} className={`border-b border-[#21262d]/40 ${i % 2 === 0 ? '' : 'bg-[#0d1117]/30'}`}>
                                  <td className="py-1.5 pr-3 text-white font-medium">{item.nama_barang}</td>
                                  <td className="py-1.5 pr-3 text-gray-300">{item.tanggal_order ? formatDate(item.tanggal_order) : '-'}</td>
                                  <td className="py-1.5 pr-3 text-gray-500 hidden sm:table-cell max-w-[180px] truncate">{item.keterangan || '-'}</td>
                                  {!done && (
                                    <td className="py-1.5 text-center">
                                      <div className="flex items-center justify-center gap-2">
                                        <button onClick={() => { setEditPOItem(item); setShowPOItemForm(true); }} className="text-gray-500 hover:text-amber-400"><Edit2 size={12} /></button>
                                        <button onClick={() => handleDeletePOItem(item.id)} className="text-gray-500 hover:text-red-400"><Trash2 size={12} /></button>
                                      </div>
                                    </td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}

                    {/* Complete / completing form */}
                    {!done && (
                      <div className="mt-3">
                        {!isCompleting ? (
                          <button
                            onClick={() => startCompleting(ms.tipe)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00c9a7]/10 text-[#00c9a7] text-xs font-medium rounded-lg border border-[#00c9a7]/30 hover:bg-[#00c9a7]/20 transition-colors"
                          >
                            <CheckCircle2 size={13} />
                            {ms.hasPOItems ? 'Selesaikan PO — Tambah 20%' : 'Tandai Selesai — +20%'}
                          </button>
                        ) : (
                          <div className="bg-[#161b22] border border-[#00c9a7]/20 rounded-lg p-3 space-y-2">
                            <p className="text-xs text-[#00c9a7] font-medium">
                              {ms.hasPOItems ? 'Konfirmasi: semua item sudah di-order' : `Tandai "${ms.label}" selesai`}
                            </p>
                            <div className="flex gap-2 flex-wrap">
                              <div className="flex flex-col gap-1">
                                <label className="text-xs text-gray-500">Tanggal Selesai</label>
                                <input
                                  type="date" value={completeDate}
                                  onChange={e => setCompleteDate(e.target.value)}
                                  className="bg-[#0d1117] border border-[#21262d] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00c9a7]"
                                />
                              </div>
                              <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
                                <label className="text-xs text-gray-500">Catatan (opsional)</label>
                                <input
                                  type="text" value={completeCatatan}
                                  onChange={e => setCompleteCatatan(e.target.value)}
                                  placeholder="catatan singkat..."
                                  className="bg-[#0d1117] border border-[#21262d] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00c9a7]"
                                />
                              </div>
                            </div>
                            <div className="flex gap-2 pt-1">
                              <button onClick={() => setCompletingTipe(null)} className="px-3 py-1.5 text-xs border border-[#21262d] text-gray-400 rounded-lg hover:bg-[#21262d]">Batal</button>
                              <button
                                onClick={handleCompleteMilestone}
                                disabled={savingMS}
                                className="px-3 py-1.5 text-xs bg-[#00c9a7] text-[#0d1117] font-semibold rounded-lg hover:bg-[#00a88c] disabled:opacity-50"
                              >
                                {savingMS ? 'Menyimpan...' : 'Simpan & +20%'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Undo button when done */}
                    {done && (
                      <div className="mt-3 flex items-center gap-2">
                        <CheckCircle2 size={13} className="text-[#00c9a7]" />
                        <span className="text-xs text-gray-400">Selesai {doneDate ? `pada ${formatDate(doneDate)}` : ''}</span>
                        <button
                          onClick={() => handleUncompleteMilestone(ms.tipe)}
                          className="ml-auto flex items-center gap-1 px-2.5 py-1 text-xs text-gray-500 hover:text-red-400 border border-[#21262d] rounded-lg hover:border-red-500/30 transition-colors"
                        >
                          <RotateCcw size={11} /> Batalkan
                        </button>
                      </div>
                    )}

                    {/* ── Progress Rencana & Aktual ─────────────────── */}
                    {(() => {
                      const DFLT    = { tanggal: '', rencana: '', aktual: '', keterangan: '' };
                      const msForms = { ...DFLT, ...(progressForms[ms.tipe] || {}) };
                      const upd     = (key, val) => setProgressForms(f => ({
                        ...f,
                        [ms.tipe]: { ...DFLT, ...(f[ms.tipe] || {}), [key]: val },
                      }));
                      const msData  = progressData.filter(d => d.milestone_tipe === ms.tipe);
                      return (
                        <div className="mt-3 pt-3 border-t border-[#21262d]/60">
                          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Progress Rencana &amp; Aktual</p>
                          <div className="flex gap-2 flex-wrap items-end">
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] text-gray-500">Tanggal</span>
                              <input
                                type="date"
                                value={msForms.tanggal}
                                onChange={e => upd('tanggal', e.target.value)}
                                className="bg-[#0d1117] border border-[#21262d] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00c9a7]"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] text-indigo-400 font-medium">Rencana (%)</span>
                              <input
                                type="number" min="0" max="100" step="0.01" placeholder="0–100"
                                value={msForms.rencana}
                                onChange={e => upd('rencana', e.target.value)}
                                className="w-20 bg-[#0d1117] border border-[#21262d] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] text-[#00c9a7] font-medium">Aktual (%)</span>
                              <input
                                type="number" min="0" max="100" step="0.01" placeholder="0–100"
                                value={msForms.aktual}
                                onChange={e => upd('aktual', e.target.value)}
                                className="w-20 bg-[#0d1117] border border-[#21262d] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00c9a7]"
                              />
                            </div>
                            <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
                              <span className="text-[11px] text-gray-500">Keterangan</span>
                              <input
                                type="text" placeholder="keterangan..."
                                value={msForms.keterangan}
                                onChange={e => upd('keterangan', e.target.value)}
                                className="bg-[#0d1117] border border-[#21262d] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#00c9a7]"
                              />
                            </div>
                            <button
                              onClick={() => handleSaveProgressData(ms.tipe)}
                              disabled={savingProgressTipe === ms.tipe || !msForms.tanggal}
                              className="px-3 py-1.5 bg-[#00c9a7]/20 border border-[#00c9a7]/30 text-[#00c9a7] text-xs rounded-lg hover:bg-[#00c9a7]/30 disabled:opacity-50 transition-colors self-end"
                            >
                              {savingProgressTipe === ms.tipe ? 'Simpan...' : 'Simpan'}
                            </button>
                          </div>
                          {msData.length > 0 && (
                            <table className="w-full text-[11px] mt-2">
                              <thead>
                                <tr className="text-gray-600 border-b border-[#21262d]">
                                  <th className="text-left py-1.5 pr-3">Tanggal</th>
                                  <th className="text-right py-1.5 pr-3 text-indigo-400/70">Rencana</th>
                                  <th className="text-right py-1.5 pr-3 text-[#00c9a7]/70">Aktual</th>
                                  <th className="text-left py-1.5 pr-3">Keterangan</th>
                                  <th className="w-5"></th>
                                </tr>
                              </thead>
                              <tbody>
                                {msData.map(d => (
                                  <tr key={d.id} className="border-b border-[#21262d]/30 hover:bg-[#0d1117]/20">
                                    <td className="py-1 pr-3 text-white">{formatDate(d.bulan)}</td>
                                    <td className="py-1 pr-3 text-right text-indigo-400 font-mono">{d.rencana !== null ? `${d.rencana}%` : '—'}</td>
                                    <td className="py-1 pr-3 text-right text-[#00c9a7] font-mono">{d.aktual !== null ? `${d.aktual}%` : '—'}</td>
                                    <td className="py-1 pr-3 text-gray-500 truncate max-w-[140px]">{d.keterangan || '—'}</td>
                                    <td className="py-1 text-right">
                                      <button onClick={() => handleDeleteProgressData(d.id)} className="text-red-500/60 hover:text-red-400 transition-colors">
                                        <Trash2 size={10} />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#21262d] flex items-center justify-between bg-[#0d1117]/20">
          <p className="text-xs text-gray-500">{milestones.length} dari 5 milestone selesai</p>
          <div className="flex items-center gap-2">
            <div className="w-32 h-1.5 bg-[#21262d] rounded-full">
              <div className="h-full rounded-full bg-[#00c9a7] transition-all duration-500" style={{ width: `${progressPct}%` }} />
            </div>
            <span className="text-xs font-bold text-[#00c9a7]">{progressPct}%</span>
          </div>
        </div>
      </div>

      {/* ═══ PROGRESS RENCANA VS AKTUAL CHART ═════════════════════════════ */}
      {progressChartData.length > 1 && (
        <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Activity size={15} className="text-[#00c9a7]" />
              <h3 className="text-sm font-semibold text-white">Progress: Rencana vs Aktual</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              progressPct >= planAtToday
                ? 'bg-green-900/30 text-green-400 border-green-500/30'
                : 'bg-amber-900/30 text-amber-400 border-amber-500/30'
            }`}>
              {progressPct >= planAtToday
                ? `▲ Sesuai / Lebih Cepat (+${progressPct - planAtToday}%)`
                : `▼ Terlambat (${planAtToday - progressPct}% di belakang)`}
            </span>
          </div>

          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={progressChartData} margin={{ top: 8, right: 24, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 9 }} />
              <YAxis
                tick={{ fill: '#8b949e', fontSize: 9 }}
                tickFormatter={v => `${v}%`}
                domain={[0, 100]}
                ticks={[0, 20, 40, 60, 80, 100]}
              />
              <Tooltip
                contentStyle={{ background: '#161b22', border: '1px solid #21262d', borderRadius: '8px', fontSize: '11px' }}
                labelStyle={{ color: '#e6edf3', marginBottom: 4 }}
                formatter={(val, name) => val !== undefined ? [`${val}%`, name] : ['-', name]}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#8b949e' }} />
              <ReferenceLine y={100} stroke="#30363d" strokeDasharray="4 4" />
              {progressChartData.some(d => d.name === todayLabel) && (
                <ReferenceLine
                  x={todayLabel}
                  stroke="#6366f1"
                  strokeWidth={1.5}
                  strokeDasharray="6 3"
                  label={{ value: 'Hari Ini', fill: '#6366f1', fontSize: 9, position: 'insideTopRight' }}
                />
              )}
              <Line
                type="monotone" dataKey="Rencana"
                stroke="#6366f1" strokeWidth={2} dot={false} strokeDasharray="6 3"
              />
              <Line
                type="monotone" dataKey="Aktual"
                stroke="#00c9a7" strokeWidth={2.5}
                dot={{ r: 3, fill: '#00c9a7', strokeWidth: 0 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#21262d] text-xs text-gray-500">
            <span>Rencana saat ini: <span className="text-indigo-400 font-semibold">{planAtToday}%</span></span>
            <span>Aktual saat ini: <span className="text-[#00c9a7] font-semibold">{progressPct}%</span></span>
            <span>Selisih: <span className={`font-semibold ${
              progressPct >= planAtToday ? 'text-green-400' : 'text-amber-400'
            }`}>{progressPct >= planAtToday ? '+' : ''}{progressPct - planAtToday}%</span></span>
          </div>

        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => openAddForm('masuk')} className="flex items-center justify-center gap-3 p-4 bg-green-900/20 border border-green-500/30 rounded-xl hover:bg-green-900/30 hover:border-green-500/50 transition-all group">
          <div className="w-9 h-9 rounded-full bg-green-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ArrowDownCircle size={20} className="text-green-400" />
          </div>
          <div className="text-left">
            <p className="text-green-400 font-bold text-sm">Catat Pemasukan</p>
            <p className="text-gray-500 text-xs">Input uang masuk project</p>
          </div>
          <Plus size={16} className="text-green-500 ml-auto" />
        </button>
        <button onClick={() => openAddForm('keluar')} className="flex items-center justify-center gap-3 p-4 bg-red-900/20 border border-red-500/30 rounded-xl hover:bg-red-900/30 hover:border-red-500/50 transition-all group">
          <div className="w-9 h-9 rounded-full bg-red-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ArrowUpCircle size={20} className="text-red-400" />
          </div>
          <div className="text-left">
            <p className="text-red-400 font-bold text-sm">Catat Pengeluaran</p>
            <p className="text-gray-500 text-xs">Input uang keluar project</p>
          </div>
          <Plus size={16} className="text-red-500 ml-auto" />
        </button>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-900/20 border border-green-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">Total Masuk</p>
            <TrendingUp size={15} className="text-green-400" />
          </div>
          <p className="text-green-400 font-bold text-sm">{formatRupiah(summary?.totalMasuk ?? totalMasuk)}</p>
          <p className="text-gray-600 text-xs mt-1">{transactions.filter(t => t.tipe === 'masuk').length} transaksi</p>
        </div>
        <div className="bg-red-900/20 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">Total Keluar</p>
            <TrendingDown size={15} className="text-red-400" />
          </div>
          <p className="text-red-400 font-bold text-sm">{formatRupiah(summary?.totalKeluar ?? totalKeluar)}</p>
          <p className="text-gray-600 text-xs mt-1">{transactions.filter(t => t.tipe === 'keluar').length} transaksi</p>
        </div>
        <div className={`border rounded-xl p-4 ${(summary?.saldo ?? (totalMasuk - totalKeluar)) >= 0 ? 'bg-teal-900/20 border-teal-500/20' : 'bg-red-900/20 border-red-500/20'}`}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">Saldo</p>
            <Wallet size={15} className={(summary?.saldo ?? (totalMasuk - totalKeluar)) >= 0 ? 'text-[#00c9a7]' : 'text-red-400'} />
          </div>
          <p className={`font-bold text-sm ${(summary?.saldo ?? (totalMasuk - totalKeluar)) >= 0 ? 'text-[#00c9a7]' : 'text-red-400'}`}>
            {formatRupiah(summary?.saldo ?? (totalMasuk - totalKeluar))}
          </p>
          <p className="text-gray-600 text-xs mt-1">{transactions.length} total transaksi</p>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Grafik Keuangan Per Bulan</h3>
            <div className="flex gap-1">
              {['bar', 'line'].map(type => (
                <button key={type} onClick={() => setActiveChart(type)} className={`px-2.5 py-1 text-xs rounded-lg transition-colors capitalize ${activeChart === type ? 'bg-[#00c9a7]/20 text-[#00c9a7] border border-[#00c9a7]/30' : 'text-gray-500 hover:text-gray-300'}`}>
                  {type === 'bar' ? 'Bar' : 'Line'}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            {activeChart === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
                <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 10 }} />
                <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} tickFormatter={v => `${v}M`} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#8b949e' }} />
                <Bar dataKey="Masuk"  fill="#00c9a7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Keluar" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
                <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 10 }} />
                <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} tickFormatter={v => `${v}M`} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#8b949e' }} />
                <Line type="monotone" dataKey="Masuk"  stroke="#00c9a7" strokeWidth={2} dot={{ fill: '#00c9a7', r: 4 }} />
                <Line type="monotone" dataKey="Keluar" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', r: 4 }} />
                <Line type="monotone" dataKey="Saldo"  stroke="#a78bfa" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#a78bfa', r: 3 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      {/* Transactions */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#21262d] flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-semibold text-white">Riwayat Transaksi</h3>
          <div className="flex items-center gap-2">
            <div className="flex bg-[#0d1117] rounded-lg p-0.5 border border-[#21262d]">
              {[['semua', 'Semua'], ['masuk', '↑ Masuk'], ['keluar', '↓ Keluar']].map(([val, lbl]) => (
                <button key={val} onClick={() => setTxFilter(val)} className={`px-2.5 py-1 text-xs rounded-md transition-colors ${txFilter === val ? 'bg-[#21262d] text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                  {lbl}
                </button>
              ))}
            </div>
            <button onClick={() => openAddForm('masuk')} className="flex items-center gap-1 px-2.5 py-1.5 bg-green-700/30 text-green-400 text-xs rounded-lg border border-green-600/30 hover:bg-green-700/50"><Plus size={12} /> Masuk</button>
            <button onClick={() => openAddForm('keluar')} className="flex items-center gap-1 px-2.5 py-1.5 bg-red-700/30 text-red-400 text-xs rounded-lg border border-red-600/30 hover:bg-red-700/50"><Plus size={12} /> Keluar</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#21262d] text-gray-400 bg-[#0d1117]/30">
                <th className="text-left px-4 py-3">Tanggal</th>
                <th className="text-left px-4 py-3">Tipe</th>
                <th className="text-left px-4 py-3">Keterangan</th>
                <th className="text-right px-4 py-3">Jumlah</th>
                <th className="text-center px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredTx.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-gray-600">
                  {txFilter === 'semua' ? 'Belum ada transaksi.' : `Tidak ada transaksi ${txFilter}.`}
                </td></tr>
              ) : filteredTx.map((t, i) => (
                <tr key={t.id} className={`border-b border-[#21262d]/50 hover:bg-[#1c2128] transition-colors ${i % 2 === 0 ? '' : 'bg-[#0d1117]/20'}`}>
                  <td className="px-4 py-3 text-gray-300">{formatDate(t.tanggal)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${t.tipe === 'masuk' ? 'bg-green-900/40 text-green-400 border border-green-600/30' : 'bg-red-900/40 text-red-400 border border-red-600/30'}`}>
                      {t.tipe === 'masuk' ? '↑ Masuk' : '↓ Keluar'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-300 max-w-[200px] truncate">{t.keterangan || '-'}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${t.tipe === 'masuk' ? 'text-green-400' : 'text-red-400'}`}>
                    {t.tipe === 'masuk' ? '+' : '-'}{formatRupiah(t.jumlah)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => { setEditTx(t); setTxFormTipe(t.tipe); setShowTxForm(true); }} className="text-gray-500 hover:text-amber-400 transition-colors"><Edit2 size={13} /></button>
                      <button onClick={() => handleDeleteTx(t.id)} className="text-gray-500 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            {filteredTx.length > 0 && (
              <tfoot>
                <tr className="border-t border-[#21262d] bg-[#0d1117]/30">
                  <td colSpan={3} className="px-4 py-2.5 text-gray-400 text-xs">{filteredTx.length} transaksi {txFilter !== 'semua' ? txFilter : ''}</td>
                  <td className="px-4 py-2.5 text-right text-xs font-semibold">
                    {txFilter === 'semua'  && <span className={(totalMasuk - totalKeluar) >= 0 ? 'text-[#00c9a7]' : 'text-red-400'}>Saldo: {formatRupiah(totalMasuk - totalKeluar)}</span>}
                    {txFilter === 'masuk'  && <span className="text-green-400">+{formatRupiah(filteredTx.reduce((a, b) => a + parseFloat(b.jumlah), 0))}</span>}
                    {txFilter === 'keluar' && <span className="text-red-400">-{formatRupiah(filteredTx.reduce((a, b) => a + parseFloat(b.jumlah), 0))}</span>}
                  </td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {showTxForm && (
        <TransactionFormModal
          transaction={editTx}
          projectId={projectId}
          defaultTipe={txFormTipe}
          onClose={() => { setShowTxForm(false); setEditTx(null); }}
          onSave={() => { setShowTxForm(false); setEditTx(null); showToast('Transaksi disimpan', 'success'); loadData(); }}
        />
      )}

      {showPOItemForm && (
        <POItemFormModal
          item={editPOItem}
          onClose={() => { setShowPOItemForm(false); setEditPOItem(null); }}
          onSave={handleSavePOItem}
        />
      )}
    </div>
  );
};

export default ProjectDashboardPage;
