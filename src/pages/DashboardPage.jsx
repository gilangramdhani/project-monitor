import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, Wallet, Activity, BarChart2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import * as apiService from '../api';
import { formatRupiah } from '../utils/helpers';
import { StatusBadge, ChartTooltip } from '../components/common';

const DashboardPage = ({ showToast, onProjectClick }) => {
  const [overview, setOverview]     = useState([]);
  const [projects, setProjects]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [totalMasuk, setTotalMasuk] = useState(0);
  const [totalKeluar, setTotalKeluar] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, pjRes] = await Promise.all([
        apiService.getDashboardOverview(),
        apiService.getProjects(),
      ]);
      const ov = ovRes.data;
      setOverview(ov.map(o => ({
        name: o.nama_project.length > 16
          ? o.nama_project.substring(0, 16) + '…'
          : o.nama_project,
        fullName: o.nama_project,
        Masuk:  parseFloat(o.masuk)  / 1000000,
        Keluar: parseFloat(o.keluar) / 1000000,
      })));
      setTotalMasuk(ov.reduce((a, b) => a + parseFloat(b.masuk  || 0), 0));
      setTotalKeluar(ov.reduce((a, b) => a + parseFloat(b.keluar || 0), 0));
      setProjects(pjRes.data);
    } catch {
      showToast('Gagal memuat data dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const saldo          = totalMasuk - totalKeluar;
  const activeProjects = projects.filter(p => p.status === 'Aktif').length;

  const summaryCards = [
    { label: 'Total Uang Masuk',   value: formatRupiah(totalMasuk),  icon: TrendingUp,  color: 'text-green-400', bg: 'bg-green-900/20 border-green-500/20' },
    { label: 'Total Uang Keluar',  value: formatRupiah(totalKeluar), icon: TrendingDown, color: 'text-red-400',   bg: 'bg-red-900/20 border-red-500/20' },
    { label: 'Saldo Keseluruhan',  value: formatRupiah(saldo),       icon: Wallet,       color: saldo >= 0 ? 'text-[#00c9a7]' : 'text-red-400', bg: saldo >= 0 ? 'bg-teal-900/20 border-teal-500/20' : 'bg-red-900/20 border-red-500/20' },
    { label: 'Project Aktif',      value: activeProjects,            icon: Activity,     color: 'text-amber-400', bg: 'bg-amber-900/20 border-amber-500/20' },
  ];

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-8 h-8 border-2 border-[#00c9a7] border-t-transparent rounded-full animate-spin" />
      <p className="text-gray-500 text-sm">Memuat dashboard...</p>
    </div>
  );

  return (
    <div className="fade-in space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <div key={i} className={`rounded-xl border p-4 ${card.bg}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-400">{card.label}</span>
              <card.icon size={18} className={card.color} />
            </div>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart All Projects */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl p-4">
        <h2 className="text-sm font-semibold text-white mb-4">Perbandingan Keuangan Semua Project</h2>
        {overview.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-10">Belum ada data transaksi</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={overview} margin={{ top: 5, right: 10, left: 10, bottom: 45 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 10 }} angle={-20} textAnchor="end" />
              <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} tickFormatter={v => `${v}M`} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#8b949e', paddingTop: '8px' }} />
              <Bar dataKey="Masuk"  fill="#00c9a7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Keluar" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* All Projects Table */}
      <div className="bg-[#161b22] border border-[#21262d] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#21262d] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Semua Project</h2>
          <span className="text-xs text-gray-500">{projects.length} project</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#21262d] text-gray-400 bg-[#0d1117]/30">
                <th className="text-left px-4 py-3">No</th>
                <th className="text-left px-4 py-3">Nama Project</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Klien</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Nilai Kontrak</th>
                <th className="text-left px-4 py-3">Progress</th>
                <th className="text-center px-4 py-3">Dashboard</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p, i) => (
                <tr
                  key={p.id}
                  onClick={() => onProjectClick(p.id)}
                  className={`border-b border-[#21262d]/50 hover:bg-[#1c2128] transition-colors cursor-pointer ${i % 2 === 0 ? '' : 'bg-[#0d1117]/20'}`}
                >
                  <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 text-[#00c9a7] font-medium hover:underline">{p.nama_project}</td>
                  <td className="px-4 py-3 text-gray-300 hidden md:table-cell">{p.klien}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-gray-300 hidden lg:table-cell">{formatRupiah(p.nilai_kontrak)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#21262d] rounded-full min-w-[50px]">
                        <div className="h-full rounded-full bg-[#00c9a7]" style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className="text-gray-400">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      className="text-gray-500 hover:text-[#00c9a7] transition-colors"
                      title="Buka Dashboard Project"
                    >
                      <BarChart2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
