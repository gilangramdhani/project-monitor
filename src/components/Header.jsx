import React from 'react';
import { Menu } from 'lucide-react';

const Header = ({ activePage, user, onMenuToggle, selectedProjectId, projectName }) => {
  const titles = {
    dashboard:   'Dashboard Overview',
    projects:    'Manajemen Project',
    dokumentasi: 'Dokumentasi',
    pengguna:    'Manajemen Pengguna',
  };

  const title = selectedProjectId
    ? `Dashboard — ${projectName || '...'}`
    : titles[activePage];

  return (
    <header className="sticky top-0 z-20 bg-[#161b22]/95 backdrop-blur border-b border-[#21262d] px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={onMenuToggle} className="text-gray-400 hover:text-white md:hidden">
          <Menu size={20} />
        </button>
        <h1 className="text-white font-semibold text-sm">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-xs text-[#00c9a7]">{user?.nama}</p>
          <p className="text-xs text-gray-500">{user?.role}</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-[#00c9a7]/20 border border-[#00c9a7]/30 flex items-center justify-center">
          <span className="text-[#00c9a7] text-xs font-bold">{user?.nama?.charAt(0)}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
