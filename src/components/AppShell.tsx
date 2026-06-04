import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import './AppShell.css';

interface AppShellProps {
  activeMenu: string;
  onMenuChange: (name: string) => void;
  eventTitle: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ 
  activeMenu, 
  onMenuChange, 
  eventTitle, 
  onLogout, 
  children 
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  return (
    <div className="app-shell">
      <Sidebar 
        activeMenu={activeMenu} 
        onMenuChange={(name) => {
          onMenuChange(name);
          setIsSidebarOpen(false);
        }} 
        isOpen={isSidebarOpen}
      />
      <main className="content">
        <Topbar 
          activeName={activeMenu} 
          eventTitle={eventTitle} 
          onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
          onLogout={onLogout}
        />
        <section className="page">
          {children}
        </section>
      </main>
    </div>
  );
};
