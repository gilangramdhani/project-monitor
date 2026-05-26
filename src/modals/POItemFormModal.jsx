import React, { useState, useEffect } from 'react';
import { Modal, FormInput, FormTextarea } from '../components/common';

const POItemFormModal = ({ item, onClose, onSave }) => {
  const [form, setForm] = useState({
    nama_barang:   '',
    tanggal_order: '',
    keterangan:    '',
  });

  useEffect(() => {
    if (item) {
      setForm({
        nama_barang:   item.nama_barang   || '',
        tanggal_order: item.tanggal_order ? item.tanggal_order.slice(0, 10) : '',
        keterangan:    item.keterangan    || '',
      });
    }
  }, [item]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama_barang.trim()) return;
    onSave(form);
  };

  return (
    <Modal title={item ? 'Edit Item PO' : 'Tambah Item PO'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Nama Barang / Item"
          value={form.nama_barang}
          onChange={e => set('nama_barang', e.target.value)}
          placeholder="cth: Analyzer Gas, Server Rack, dll"
          required
        />
        <FormInput
          label="Tanggal Order"
          type="date"
          value={form.tanggal_order}
          onChange={e => set('tanggal_order', e.target.value)}
        />
        <FormTextarea
          label="Keterangan (opsional)"
          value={form.keterangan}
          onChange={e => set('keterangan', e.target.value)}
          placeholder="Spesifikasi, vendor, catatan lain..."
          rows={2}
        />
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm border border-[#21262d] text-gray-400 rounded-lg hover:bg-[#21262d] transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 text-sm bg-[#00c9a7] text-[#0d1117] font-semibold rounded-lg hover:bg-[#00a88c] transition-colors"
          >
            {item ? 'Simpan Perubahan' : 'Tambah Item'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default POItemFormModal;
