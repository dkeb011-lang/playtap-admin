import React, { useMemo, useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './VisitorManagementPage.css';

type VisitStatus = '미입장' | '입장중' | '퇴장' | '차단';
type RfidStatus = '연결완료' | '미연결' | '분실잠금';
type TicketGrade = '일반' | 'VIP' | '초대권';

interface Visitor {
  id: string;
  name: string;
  phone: string;
  email: string;
  ticketId: string;
  ticketGrade: TicketGrade;
  visitStatus: VisitStatus;
  rfid: string;
  rfidStatus: RfidStatus;
  pointBalance: number;
  lastEntry: string;
  lastPayment: string;
  vehicle: string;
  memo: string;
}

const initialVisitors: Visitor[] = [
  {
    id: 'V-1001',
    name: '김민준',
    phone: '010-1234-5678',
    email: 'minjun@example.com',
    ticketId: 'T-D2-00041',
    ticketGrade: '일반',
    visitStatus: '입장중',
    rfid: 'RF-93A21',
    rfidStatus: '연결완료',
    pointBalance: 32000,
    lastEntry: 'Gate A · 14:28',
    lastPayment: 'F&B A · 18,000원',
    vehicle: '12가 3456',
    memo: 'DAY 2 일반 방문자',
  },
  {
    id: 'V-1002',
    name: '박서연',
    phone: '010-2222-8811',
    email: 'seoyeon@example.com',
    ticketId: 'T-VIP-0007',
    ticketGrade: 'VIP',
    visitStatus: '입장중',
    rfid: 'RF-22K81',
    rfidStatus: '연결완료',
    pointBalance: 76000,
    lastEntry: 'VIP Gate · 14:28',
    lastPayment: 'MD 부스 · 24,000원',
    vehicle: '미등록',
    memo: 'VIP 라운지 접근 가능',
  },
  {
    id: 'V-1003',
    name: '이도윤',
    phone: '010-3333-1200',
    email: 'doyoon@example.com',
    ticketId: 'T-D2-00118',
    ticketGrade: '일반',
    visitStatus: '미입장',
    rfid: '미연결',
    rfidStatus: '미연결',
    pointBalance: 0,
    lastEntry: '-',
    lastPayment: 'PG 환불대기 · 30,000원',
    vehicle: '미등록',
    memo: 'RFID 연결 필요',
  },
  {
    id: 'V-1004',
    name: '최하린',
    phone: '010-4444-9001',
    email: 'harin@example.com',
    ticketId: 'T-D1-00088',
    ticketGrade: '일반',
    visitStatus: '차단',
    rfid: 'RF-77Q10',
    rfidStatus: '분실잠금',
    pointBalance: 0,
    lastEntry: 'Gate B · 12:11',
    lastPayment: '충전 오류 · 50,000원',
    vehicle: '미등록',
    memo: '결제 오류 확인 필요',
  },
  {
    id: 'V-1005',
    name: '초대 게스트',
    phone: '010-5555-0102',
    email: 'guest@example.com',
    ticketId: 'T-INV-0102',
    ticketGrade: '초대권',
    visitStatus: '미입장',
    rfid: '미연결',
    rfidStatus: '미연결',
    pointBalance: 0,
    lastEntry: '-',
    lastPayment: '-',
    vehicle: '미등록',
    memo: 'DAY 3 초대권',
  },
];

export const VisitorManagementPage: React.FC = () => {
  const [visitors, setVisitors] = useState(initialVisitors);
  const [selectedId, setSelectedId] = useState(initialVisitors[0].id);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'전체' | VisitStatus>('전체');

  const selectedVisitor = visitors.find(visitor => visitor.id === selectedId) || visitors[0];
  const filteredVisitors = useMemo(() => {
    return visitors.filter(visitor => {
      const matchesStatus = statusFilter === '전체' || visitor.visitStatus === statusFilter;
      const target = `${visitor.name} ${visitor.phone} ${visitor.email} ${visitor.ticketId} ${visitor.rfid}`;
      return matchesStatus && target.toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [query, statusFilter, visitors]);

  const updateVisitor = (id: string, patch: Partial<Visitor>) => {
    setVisitors(prev => prev.map(visitor => visitor.id === id ? { ...visitor, ...patch } : visitor));
  };

  const lockWristband = () => {
    updateVisitor(selectedVisitor.id, { rfidStatus: '분실잠금', visitStatus: selectedVisitor.visitStatus === '차단' ? '차단' : selectedVisitor.visitStatus });
  };

  const toggleBlock = () => {
    updateVisitor(selectedVisitor.id, { visitStatus: selectedVisitor.visitStatus === '차단' ? '미입장' : '차단' });
  };

  const saveMemo = (memo: string) => {
    updateVisitor(selectedVisitor.id, { memo });
  };

  return (
    <div className="page-content">
      <Hero
        badge="VISITOR PROFILE"
        title="일반 방문자 관리"
        description="방문자별 티켓, RFID 팔찌, 포인트 잔액, 입장 이력과 운영 메모를 사람 단위로 확인합니다. 티켓-RFID 연결은 티켓 관리에서 처리합니다."
        sideTitle="입장중"
        sideDescription={`${visitors.filter(visitor => visitor.visitStatus === '입장중').length.toLocaleString()}명`}
      />

      <div className="visitor-kpi-grid">
        <VisitorKpi label="전체 방문자" value={visitors.length.toLocaleString()} sub="등록 기준" />
        <VisitorKpi label="입장중" value={visitors.filter(visitor => visitor.visitStatus === '입장중').length.toLocaleString()} sub="현장 체류" />
        <VisitorKpi label="RFID 연결" value={visitors.filter(visitor => visitor.rfidStatus === '연결완료').length.toLocaleString()} sub="팔찌 연결 완료" />
        <VisitorKpi label="차단/주의" value={visitors.filter(visitor => visitor.visitStatus === '차단' || visitor.rfidStatus === '분실잠금').length.toLocaleString()} sub="관리자 확인 필요" warn />
      </div>

      <div className="visitor-layout">
        <Panel
          title="방문자 목록"
          subtitle="이름, 전화번호, 이메일, 티켓, RFID 통합 검색"
          action={
            <select className="visitor-select" value={statusFilter} onChange={event => setStatusFilter(event.target.value as '전체' | VisitStatus)}>
              <option value="전체">전체</option>
              <option value="미입장">미입장</option>
              <option value="입장중">입장중</option>
              <option value="퇴장">퇴장</option>
              <option value="차단">차단</option>
            </select>
          }
        >
          <div className="visitor-search">
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="이름 / 전화번호 / 티켓 ID / RFID 검색" />
          </div>
          <div className="visitor-table-wrap">
            <table className="visitor-table">
              <thead>
                <tr>
                  <th>방문자</th>
                  <th>티켓</th>
                  <th>입장</th>
                  <th>RFID</th>
                  <th>잔액</th>
                </tr>
              </thead>
              <tbody>
                {filteredVisitors.map(visitor => (
                  <tr key={visitor.id} onClick={() => setSelectedId(visitor.id)} className={selectedId === visitor.id ? 'selected-row' : ''}>
                    <td><b>{visitor.name}</b><span>{visitor.phone}</span></td>
                    <td>{visitor.ticketGrade}<span>{visitor.ticketId}</span></td>
                    <td><VisitorStatus status={visitor.visitStatus} /></td>
                    <td><VisitorStatus status={visitor.rfidStatus} /></td>
                    <td>₩{visitor.pointBalance.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="방문자 상세" subtitle="사람 단위 통합 운영 정보">
          <div className="visitor-detail">
            <div className="visitor-profile-head">
              <div className="visitor-avatar">{selectedVisitor.name.slice(0, 1)}</div>
              <div>
                <h3>{selectedVisitor.name}</h3>
                <p>{selectedVisitor.email}</p>
              </div>
              <VisitorStatus status={selectedVisitor.visitStatus} />
            </div>

            <div className="visitor-detail-list">
              <span>전화번호 <b>{selectedVisitor.phone}</b></span>
              <span>티켓 <b>{selectedVisitor.ticketId} · {selectedVisitor.ticketGrade}</b></span>
              <span>RFID <b>{selectedVisitor.rfid} · {selectedVisitor.rfidStatus}</b></span>
              <span>포인트 잔액 <b>₩{selectedVisitor.pointBalance.toLocaleString()}</b></span>
              <span>최근 입장 <b>{selectedVisitor.lastEntry}</b></span>
              <span>최근 사용 <b>{selectedVisitor.lastPayment}</b></span>
              <span>차량 <b>{selectedVisitor.vehicle}</b></span>
            </div>

            <div className="visitor-actions">
              <button onClick={lockWristband}>팔찌 잠금</button>
              <button className={selectedVisitor.visitStatus === '차단' ? 'release' : 'danger'} onClick={toggleBlock}>
                {selectedVisitor.visitStatus === '차단' ? '차단 해제' : '방문자 차단'}
              </button>
            </div>

            <label className="visitor-memo">
              <span>관리자 메모</span>
              <textarea value={selectedVisitor.memo} onChange={event => saveMemo(event.target.value)} rows={5} />
            </label>
          </div>
        </Panel>
      </div>
    </div>
  );
};

const VisitorKpi: React.FC<{ label: string; value: string; sub: string; warn?: boolean }> = ({ label, value, sub, warn }) => (
  <div className={`visitor-kpi ${warn ? 'warn' : ''}`}>
    <p>{label}</p>
    <b>{value}</b>
    <span>{sub}</span>
  </div>
);

const VisitorStatus: React.FC<{ status: string }> = ({ status }) => (
  <span className={`visitor-status ${visitorStatusClass(status)}`}>{status}</span>
);

const visitorStatusClass = (status: string) => {
  if (['입장중', '연결완료'].includes(status)) return 'ok';
  if (['미입장', '퇴장', '미연결'].includes(status)) return 'wait';
  if (['차단', '분실잠금'].includes(status)) return 'danger';
  return 'neutral';
};
