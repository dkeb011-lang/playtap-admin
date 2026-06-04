import React from 'react';
import './Topbar.css';

interface TopbarProps {
  activeName: string;
  eventTitle: string;
  onMenuToggle: () => void;
  onLogout: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ activeName, eventTitle, onMenuToggle, onLogout }) => {
  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="mobile-menu" onClick={onMenuToggle}>☰</button>
        <div className="top-title">
          <small>{activeName}</small>
          <h2>{eventTitle}</h2>
        </div>
      </div>
      <div className="top-actions">
        <div className="search-mini">방문자, 티켓, 차량 검색</div>
        <button className="icon-btn">✉</button>
        <button className="icon-btn logout" onClick={onLogout}>↩</button>
      </div>
    </header>
  );
};
