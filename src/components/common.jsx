import React, { useEffect } from 'react';
import { Check, AlertCircle, X } from 'lucide-react';

// =================== BADGES ===================
export const StatusBadge = ({ status }) => {
  const map = {
    'Aktif': 'bg-teal-900/40 text-teal-300 border border-teal-500/30',
    'Selesai': 'bg-blue-900/40 text-blue-300 border border-blue-500/30',
    'Pending': 'bg-amber-900/40 text-amber-300 border border-amber-500/30',
    'Dibatalkan': 'bg-red-900/40 text-red-400 border border-red-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] || 'bg-gray-700 text-gray-300'}`}>
      {status}
    </span>
  );
};

export const RoleBadge = ({ role }) => {
  const map = {
    'Admin': 'bg-purple-900/40 text-purple-300 border border-purple-500/30',
    'Manager': 'bg-teal-900/40 text-teal-300 border border-teal-500/30',
    'Viewer': 'bg-gray-700/60 text-gray-300 border border-gray-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[role] || 'bg-gray-700 text-gray-300'}`}>
      {role}
    </span>
  );
};

// =================== TOAST ===================
export const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const c = type === 'success'
    ? 'bg-teal-900 border-teal-500 text-teal-200'
    : 'bg-red-900 border-red-500 text-red-200';

  return (
    <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg border flex items-center gap-2 shadow-xl ${c}`}>
      {type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
      <span className="text-sm">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  );
};

// =================== MODAL ===================
export const Modal = ({ title, onClose, children, size = 'max-w-lg' }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div className={`bg-[#161b22] border border-[#21262d] rounded-xl w-full ${size} mx-4 shadow-2xl max-h-[90vh] overflow-y-auto`}>
      <div className="flex items-center justify-between p-4 border-b border-[#21262d]">
        <h2 className="text-[#00c9a7] font-semibold text-sm">{title}</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X size={18} />
        </button>
      </div>
      <div className="p-4">{children}</div>
    </div>
  </div>
);

// =================== FORM HELPERS ===================
export const FormInput = ({ label, ...props }) => (
  <div className="mb-3">
    <label className="block text-xs text-gray-400 mb-1">{label}</label>
    <input
      {...props}
      className="w-full bg-[#0d1117] border border-[#21262d] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00c9a7] transition-colors"
    />
  </div>
);

export const FormSelect = ({ label, children, ...props }) => (
  <div className="mb-3">
    <label className="block text-xs text-gray-400 mb-1">{label}</label>
    <select
      {...props}
      className="w-full bg-[#0d1117] border border-[#21262d] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00c9a7]"
    >
      {children}
    </select>
  </div>
);

export const FormTextarea = ({ label, ...props }) => (
  <div className="mb-3">
    <label className="block text-xs text-gray-400 mb-1">{label}</label>
    <textarea
      {...props}
      rows={3}
      className="w-full bg-[#0d1117] border border-[#21262d] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00c9a7] resize-none"
    />
  </div>
);

// =================== CHART TOOLTIP ===================
export const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#1c2128] border border-[#30363d] rounded-lg p-3 text-xs shadow-xl">
      <p className="text-gray-300 font-medium mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-400">{p.name}:</span>
          <span style={{ color: p.color }} className="font-semibold">
            Rp {Number(p.value).toFixed(1)}M
          </span>
        </div>
      ))}
    </div>
  );
};
