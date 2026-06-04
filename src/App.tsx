import React, { useState } from 'react';
import { LoginScreen } from './pages/LoginScreen';
import { EventSelection } from './pages/EventSelection';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { VehiclePage } from './pages/VehiclePage';
import { NoticePage } from './pages/NoticePage';
import { AppUpdatePage } from './pages/AppUpdatePage';
import { BasicInfoPage, SchedulePage, VenuePage, BannerPage } from './pages/EventManagement';
import { EntryManagementPage, TicketManagementPage, PointPaymentPage } from './pages/EntryTicketPages';
import { VisitorManagementPage } from './pages/VisitorManagementPage';
import { StaffPressPage } from './pages/StaffPressPage';
import { PointSettlementPage, CrowdControlPage } from './pages/OperationalPages';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { Event } from './types';
import { EVENTS } from './data/mockData';
import './styles/global.css';

type Screen = 'login' | 'selection' | 'app';

const implementedMenus = new Set([
  '대시보드',
  '기본정보 수정',
  '일정 관리',
  '장소 관리',
  '배너 관리',
  '입장관리',
  '티켓 관리',
  '요금 관리',
  '일반 방문자 관리',
  '관리자 및 프레스 관리',
  '차량등록',
  '포인트 정산 관리',
  '인원 및 혼잡 관리',
  '정보 업데이트',
  '공지사항 추가',
  '관리자 설정',
]);

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('login');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [activeMenu, setActiveMenu] = useState('대시보드');

  const handleLogin = () => setScreen('selection');

  const handleSelectEvent = (event: Event) => {
    setSelectedEvent(event);
    setScreen('app');
  };

  const handleLogout = () => {
    setScreen('selection');
    setSelectedEvent(null);
    setActiveMenu('대시보드');
  };

  if (screen === 'login') {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (screen === 'selection') {
    return <EventSelection events={EVENTS} onSelect={handleSelectEvent} />;
  }

  return (
    <AppShell
      activeMenu={activeMenu}
      onMenuChange={setActiveMenu}
      eventTitle={selectedEvent?.title || ''}
      onLogout={handleLogout}
    >
      {activeMenu === '대시보드' && <DashboardPage eventTitle={selectedEvent?.title || ''} />}
      {activeMenu === '기본정보 수정' && <BasicInfoPage />}
      {activeMenu === '일정 관리' && <SchedulePage />}
      {activeMenu === '장소 관리' && <VenuePage />}
      {activeMenu === '배너 관리' && <BannerPage />}
      {activeMenu === '입장관리' && <EntryManagementPage />}
      {activeMenu === '티켓 관리' && <TicketManagementPage />}
      {activeMenu === '요금 관리' && <PointPaymentPage />}
      {activeMenu === '일반 방문자 관리' && <VisitorManagementPage />}
      {activeMenu === '관리자 및 프레스 관리' && <StaffPressPage />}
      {activeMenu === '차량등록' && <VehiclePage eventTitle={selectedEvent?.title || ''} />}
      {activeMenu === '포인트 정산 관리' && <PointSettlementPage />}
      {activeMenu === '인원 및 혼잡 관리' && <CrowdControlPage />}
      {activeMenu === '정보 업데이트' && <AppUpdatePage />}
      {activeMenu === '공지사항 추가' && <NoticePage />}
      {activeMenu === '관리자 설정' && <AdminSettingsPage />}

      {!implementedMenus.has(activeMenu) && <PlaceholderPage title={activeMenu} />}
    </AppShell>
  );
};

const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="page-content" style={{ padding: '40px', textAlign: 'center' }}>
    <h2>{title} 페이지 준비중</h2>
    <p>해당 영역은 현재 개발 진행 중입니다.</p>
  </div>
);

export default App;
