import React, { useState } from 'react';
import { Activity, AlertCircle } from 'lucide-react';
import * as apiService from '../api';

const LoginPage = ({ onLogin }) => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiService.login(email, password);
      onLogin(res.data.user);
    } catch (err) {
      setError(
        err.response
          ? err.response.data.message
          : 'Login gagal. Periksa koneksi ke server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#00c9a7]/10 border border-[#00c9a7]/30 mb-4">
            <Activity size={28} className="text-[#00c9a7]" />
          </div>
          <h1 className="text-2xl font-bold text-white">ProjectPulse</h1>
          <p className="text-gray-500 text-sm mt-1">Project Monitoring System</p>
        </div>

        <div className="bg-[#161b22] border border-[#21262d] rounded-2xl p-6 shadow-2xl">
          <h2 className="text-white font-semibold text-sm mb-4">Masuk ke akun Anda</h2>

          {error && (
            <div className="mb-4 px-3 py-2.5 bg-red-900/30 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-400 text-xs">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="block text-xs text-gray-400 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="admin@projectpulse.com"
                className="w-full bg-[#0d1117] border border-[#21262d] rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#00c9a7] transition-colors"
              />
            </div>
            <div className="mb-5">
              <label className="block text-xs text-gray-400 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-[#0d1117] border border-[#21262d] rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#00c9a7] transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#00c9a7] text-[#0d1117] font-bold text-sm rounded-lg hover:bg-[#00a88c] transition-colors disabled:opacity-50"
            >
              {loading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
