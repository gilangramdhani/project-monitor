import React, { useState } from 'react';
import * as apiService from '../api';
import { Modal, FormInput } from '../components/common';

const TransactionFormModal = ({ transaction, projectId, defaultTipe, onClose, onSave }) => {
  const [form, setForm] = useState(transaction || {
    project_id: projectId,
    tipe: defaultTipe || 'masuk',
    jumlah: '',
    keterangan: '',
    tanggal: new Date().toISOString().split('T')[0],
  });
  const [saving, setSaving] = useState(false);

  const isMasuk = form.tipe === 'masuk';
  const titleColor = isMasuk ? 'text-green-400' : 'text-red-400';
  const btnColor   = isMasuk ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (transaction && transaction.id) {
        await apiService.updateTransaction(transaction.id, form);
      } else {
        await apiService.createTransaction(form);
      }
      onSave();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={transaction?.id ? 'Edit Transaksi' : (isMasuk ? '📥 Catat Uang Masuk' : '📤 Catat Uang Keluar')}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className={`mb-4 p-3 rounded-lg border ${isMasuk ? 'bg-green-900/20 border-green-500/30' : 'bg-red-900/20 border-red-500/30'}`}>
          <p className={`text-xs font-semibold ${titleColor}`}>
            {isMasuk ? '↑ PEMASUKAN / UANG MASUK' : '↓ PENGELUARAN / UANG KELUAR'}
          </p>
        </div>

        {/* Type toggle (only for new transactions) */}
        {!transaction && (
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, tipe: 'masuk' })}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                form.tipe === 'masuk'
                  ? 'bg-green-600 text-white border-green-500'
                  : 'bg-transparent text-gray-400 border-[#21262d] hover:border-green-500/50'
              }`}
            >
              ↑ Uang Masuk
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, tipe: 'keluar' })}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                form.tipe === 'keluar'
                  ? 'bg-red-600 text-white border-red-500'
                  : 'bg-transparent text-gray-400 border-[#21262d] hover:border-red-500/50'
              }`}
            >
              ↓ Uang Keluar
            </button>
          </div>
        )}

        <FormInput
          label="Jumlah (Rp) *"
          type="number"
          min="0"
          placeholder="contoh: 5000000"
          value={form.jumlah}
          onChange={e => setForm({ ...form, jumlah: e.target.value })}
          required
        />
        <FormInput
          label="Keterangan / Deskripsi"
          placeholder="contoh: Pembayaran termin 1, Biaya server..."
          value={form.keterangan}
          onChange={e => setForm({ ...form, keterangan: e.target.value })}
        />
        <FormInput
          label="Tanggal Transaksi *"
          type="date"
          value={form.tanggal ? form.tanggal.split('T')[0] : ''}
          onChange={e => setForm({ ...form, tanggal: e.target.value })}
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
            className={`flex-1 px-4 py-2 text-sm text-white font-semibold rounded-lg transition-colors disabled:opacity-50 ${btnColor}`}
          >
            {saving ? 'Menyimpan...' : `Simpan ${isMasuk ? 'Pemasukan' : 'Pengeluaran'}`}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TransactionFormModal;
