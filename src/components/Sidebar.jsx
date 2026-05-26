import React from 'react';
import {
  LayoutDashboard, FolderKanban, FileText, Users,
  LogOut, Activity, ChevronLeft, ChevronRight, BarChart2,
} from 'lucide-react';

const Sidebar = ({ activePage, setActivePage, onLogout, collapsed, setCollapsed, selectedProjectId }) => {
  const navItems = [
    { id: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
    { id: 'projects',    label: 'Projects',    icon: FolderKanban },
    { id: 'dokumentasi', label: 'Dokumentasi', icon: FileText },
    { id: 'pengguna',    label: 'Pengguna',    icon: Users },
  ];

  const isProjectDetail = !!selectedProjectId;

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-[#161b22] border-r border-[#21262d] z-30 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-[#21262d]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#00c9a7] flex items-center justify-center">
              <Activity size={14} className="text-[#0d1117]" />
            </div>
            <span className="text-[#00c9a7] font-bold text-sm tracking-wider">ProjectPulse</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-gray-400 hover:text-[#00c9a7] transition-colors ml-auto"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="p-2 mt-2">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActivePage(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all text-sm ${
              activePage === id && !isProjectDetail
                ? 'bg-[#00c9a7]/10 text-[#00c9a7] border border-[#00c9a7]/20'
                : 'text-gray-400 hover:bg-[#1c2128] hover:text-white'
            }`}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}

        {isProjectDetail && !collapsed && (
          <div className="mt-2 px-3 py-2 rounded-lg bg-amber-900/20 border border-amber-500/20">
            <p className="text-amber-400 text-xs font-medium flex items-center gap-1">
              <BarChart2 size={12} /> Project Dashboard
            </p>
          </div>
        )}
      </nav>

      {/* Logout */}
      <div className="absolute bottom-4 left-0 right-0 px-2">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-900/20 transition-all text-sm"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
