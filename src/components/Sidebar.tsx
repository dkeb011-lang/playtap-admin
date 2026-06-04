import React from 'react';
import { MENU } from '../data/mockData';
import './Sidebar.css';

interface SidebarProps {
  activeMenu: string;
  onMenuChange: (name: string) => void;
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeMenu, onMenuChange, isOpen }) => {
  const groups = Array.from(new Set(MENU.map(item => item.group)));

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="setting-card">
        <small>SETTING STATUS</small>
        <h2>세팅중 74%</h2>
        <div className="setting-progress"><span style={{ width: '74%' }}></span></div>
        <p>다음 세팅 : RFID 게이트 장비 연결</p>
      </div>

      <div className="permission-card">
        <div className="permission-head">
          <small>ADMIN PERMISSION</small>
          <span className="permission-current">AAA 등급</span>
        </div>
        <div className="role-list">
          <div className="role-item active"><span>AAA 총괄 관리자</span><span>전체 권한</span></div>
          <div className="role-item"><span>MANAGER 운영 관리자</span><span>운영 권한</span></div>
          <div className="role-item"><span>STAFF 일반 스태프</span><span>현장 권한</span></div>
          <div className="role-item"><span>PRESS 프레스</span><span>조회 권한</span></div>
        </div>
      </div>

      {groups.map(group => (
        <div key={group} className="nav-group">
          <p className="nav-title">{group}</p>
          {MENU.filter(item => item.group === group).map(item => (
            <button
              key={item.name}
              className={`nav-btn ${activeMenu === item.name ? 'active' : ''}`}
              onClick={() => onMenuChange(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
};
