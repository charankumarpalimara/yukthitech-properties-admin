import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import AuthBootstrap from '../auth/AuthBootstrap';
import PermissionGate from '../auth/PermissionGate';

export default function Layout() {
  const collapsed = useSelector(s => s.ui.sidebarCollapsed);

  useEffect(() => {
    document.body.classList.add('admin-panel');
    document.documentElement.style.fontSize = '14px';
    return () => {
      document.body.classList.remove('admin-panel');
      document.documentElement.style.fontSize = '';
    };
  }, []);

  return (
    <AuthBootstrap>
      <div className="admin-panel min-h-screen bg-surface font-sans">
        <Sidebar />
        <Topbar />
        <main
          className={`transition-all duration-500 ease-in-out pt-20 min-h-screen ${collapsed ? 'ml-20' : 'ml-64'}`}
        >
          <div className="p-5 animate-fade-in">
            <PermissionGate>
              <Outlet />
            </PermissionGate>
          </div>
        </main>
      </div>
    </AuthBootstrap>
  );
}
