import React, { useState, useCallback } from 'react';
import { Toast } from './components/common';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDashboardPage from './pages/ProjectDashboardPage';
import DocumentasiPage from './pages/DocumentasiPage';
import PenggunaPage from './pages/PenggunaPage';

export default function App() {
  const [user, setUser]                               = useState(() => {
    try { const s = localStorage.getItem('pp_user'); return s ? JSON.parse(s) : null; } catch { return null; }
  });
  const [activePage, setActivePage]                   = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId]     = useState(null);
  const [selectedProjectName, setSelectedProjectName] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed]       = useState(false);
  const [toast, setToast]                             = useState(null);

  const showToast = useCallback((message, type) => {
    setToast({ message, type: type || 'success' });
  }, []);

  const handleProjectClick = useCallback((id) => {
    setSelectedProjectId(id);
    setSelectedProjectName('');
  }, []);

  const handleBackFromProject = useCallback(() => {
    setSelectedProjectId(null);
    setSelectedProjectName('');
  }, []);

  const handleSetActivePage = useCallback((page) => {
    setSelectedProjectId(null);
    setSelectedProjectName('');
    setActivePage(page);
  }, []);

  const handleLogin = (u) => { localStorage.setItem('pp_user', JSON.stringify(u)); setUser(u); };

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const pages = {
    dashboard:   <DashboardPage   showToast={showToast} onProjectClick={handleProjectClick} />,
    projects:    <ProjectsPage    showToast={showToast} onProjectClick={handleProjectClick} />,
    dokumentasi: <DocumentasiPage showToast={showToast} />,
    pengguna:    <PenggunaPage    showToast={showToast} />,
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Sidebar
        activePage={activePage}
        setActivePage={handleSetActivePage}
        onLogout={() => {
          localStorage.removeItem('pp_user');
          setUser(null);
          setActivePage('dashboard');
          setSelectedProjectId(null);
        }}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        selectedProjectId={selectedProjectId}
      />

      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-60'}`}>
        <Header
          activePage={activePage}
          user={user}
          onMenuToggle={() => setSidebarCollapsed(c => !c)}
          selectedProjectId={selectedProjectId}
          projectName={selectedProjectName}
        />

        <main className="p-5">
          {selectedProjectId ? (
            <ProjectDashboardPage
              projectId={selectedProjectId}
              onBack={handleBackFromProject}
              showToast={showToast}
              onNameLoaded={setSelectedProjectName}
            />
          ) : (
            pages[activePage]
          )}
        </main>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
