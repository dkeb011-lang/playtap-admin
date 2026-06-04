import React, { useMemo, useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './EntryTicketPages.css';

type GateStatus = '운영중' | '혼잡' | '점검중' | '마감';
type TicketStatus = '미사용' | '입장완료' | '취소' | '차단' | '분실';
type TicketGrade = '일반' | 'VIP' | 'STAFF' | 'PRESS' | '초대권';
type PaymentStatus = '결제완료' | '충전완료' | '사용완료' | '환불대기' | '환불완료' | '오류';
type WristbandStatus = '연결완료' | '미연결' | '분실잠금' | '재발급필요';

interface Gate {
  name: string;
  status: GateStatus;
  entered: number;
  failed: number;
  lastTag: string;
}

interface EntryLog {
  id: string;
  time: string;
  gate: string;
  user: string;
  ticket: TicketGrade;
  rfid: string;
  result: '성공' | '실패' | '재입장';
  reason: string;
}

interface Ticket {
  id: string;
  holder: string;
  grade: TicketGrade;
  day: string;
  status: TicketStatus;
  rfid: string;
  zones: string;
  lastEntry: string;
}

interface PaymentRecord {
  id: string;
  user: string;
  rfid: string;
  pgApproval: string;
  booth: string;
  paid: number;
  charged: number;
  used: number;
  balance: number;
  status: PaymentStatus;
  time: string;
}

interface Wristband {
  user: string;
  rfid: string;
  balance: number;
  status: WristbandStatus;
  lastUsed: string;
}

const initialGates: Gate[] = [
  { name: 'Gate A', status: '운영중', entered: 4280, failed: 18, lastTag: '14:28:22' },
  { name: 'Gate B', status: '혼잡', entered: 3180, failed: 32, lastTag: '14:28:19' },
  { name: 'VIP Gate', status: '운영중', entered: 420, failed: 1, lastTag: '14:27:58' },
  { name: 'Staff Gate', status: '점검중', entered: 184, failed: 4, lastTag: '14:18:11' },
];

const initialEntryLogs: EntryLog[] = [
  { id: 'E-1004', time: '14:28:22', gate: 'Gate A', user: '김민준', ticket: '일반', rfid: 'RF-93A21', result: '성공', reason: 'DAY 2 입장' },
  { id: 'E-1003', time: '14:28:19', gate: 'Gate B', user: '박서연', ticket: 'VIP', rfid: 'RF-22K81', result: '재입장', reason: '재입장 허용' },
  { id: 'E-1002', time: '14:27:40', gate: 'Gate B', user: '이도윤', ticket: '일반', rfid: 'RF-00P17', result: '실패', reason: 'RFID 미연결' },
  { id: 'E-1001', time: '14:26:58', gate: 'VIP Gate', user: 'PRESS01', ticket: 'PRESS', rfid: 'RF-PR901', result: '성공', reason: '프레스 권한' },
];

const initialTickets: Ticket[] = [
  { id: 'T-D2-00041', holder: '김민준', grade: '일반', day: 'DAY 2', status: '입장완료', rfid: 'RF-93A21', zones: '일반구역, F&B', lastEntry: '14:28:22' },
  { id: 'T-VIP-0007', holder: '박서연', grade: 'VIP', day: 'ALL DAY', status: '입장완료', rfid: 'RF-22K81', zones: 'VIP, 메인스테이지, 라운지', lastEntry: '14:28:19' },
  { id: 'T-D2-00118', holder: '이도윤', grade: '일반', day: 'DAY 2', status: '미사용', rfid: '미연결', zones: '일반구역', lastEntry: '-' },
  { id: 'T-ST-0042', holder: '운영스태프 42', grade: 'STAFF', day: 'ALL DAY', status: '차단', rfid: 'RF-ST042', zones: '백스테이지, 운영본부', lastEntry: '12:02:11' },
  { id: 'T-INV-0102', holder: '초대 게스트', grade: '초대권', day: 'DAY 3', status: '미사용', rfid: '미연결', zones: '일반구역', lastEntry: '-' },
];

const initialPayments: PaymentRecord[] = [
  { id: 'PAY-90041', user: '김민준', rfid: 'RF-93A21', pgApproval: 'PG-240602-8812', booth: 'PG 충전', paid: 50000, charged: 50000, used: 0, balance: 32000, status: '충전완료', time: '13:58:11' },
  { id: 'USE-12088', user: '김민준', rfid: 'RF-93A21', pgApproval: '-', booth: 'F&B A', paid: 0, charged: 0, used: 18000, balance: 32000, status: '사용완료', time: '14:18:02' },
  { id: 'PAY-90040', user: '박서연', rfid: 'RF-22K81', pgApproval: 'PG-240602-8808', booth: 'PG 충전', paid: 100000, charged: 100000, used: 0, balance: 76000, status: '결제완료', time: '13:44:35' },
  { id: 'REF-00012', user: '이도윤', rfid: '미연결', pgApproval: 'PG-240602-8711', booth: 'PG 취소', paid: 30000, charged: 0, used: 0, balance: 0, status: '환불대기', time: '13:12:04' },
  { id: 'ERR-00003', user: '최하린', rfid: 'RF-77Q10', pgApproval: 'PG-240602-8630', booth: 'PG 충전', paid: 50000, charged: 0, used: 0, balance: 0, status: '오류', time: '12:58:44' },
];

const initialWristbands: Wristband[] = [
  { user: '김민준', rfid: 'RF-93A21', balance: 32000, status: '연결완료', lastUsed: 'F&B A · 14:18' },
  { user: '박서연', rfid: 'RF-22K81', balance: 76000, status: '연결완료', lastUsed: 'MD 부스 · 14:02' },
  { user: '이도윤', rfid: '미연결', balance: 0, status: '미연결', lastUsed: '-' },
  { user: '분실신고', rfid: 'RF-44L92', balance: 12500, status: '분실잠금', lastUsed: 'Beer Booth · 13:20' },
];

const nowTime = () => new Date().toLocaleTimeString('ko-KR', { hour12: false });

export const EntryManagementPage: React.FC = () => {
  const [gates, setGates] = useState(initialGates);
  const [logs, setLogs] = useState(initialEntryLogs);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('RFID 또는 티켓번호를 입력하고 조회하세요.');

  const totalEntered = gates.reduce((sum, gate) => sum + gate.entered, 0);
  const totalFailed = gates.reduce((sum, gate) => sum + gate.failed, 0);

  const addEntryLog = (result: EntryLog['result'], reason: string) => {
    const time = nowTime();
    const user = query.trim() || '현장 확인';
    const rfid = query.trim().startsWith('RF-') ? query.trim() : `RF-MAN-${String(logs.length + 1).padStart(3, '0')}`;
    setLogs(prev => [
      { id: `E-${Date.now()}`, time, gate: 'Gate A', user, ticket: '일반', rfid, result, reason },
      ...prev,
    ]);
    setGates(prev => prev.map(gate => gate.name === 'Gate A' ? {
      ...gate,
      entered: result === '실패' ? gate.entered : gate.entered + 1,
      failed: result === '실패' ? gate.failed + 1 : gate.failed,
      lastTag: time,
    } : gate));
  };

  const handleLookup = () => {
    if (!query.trim()) {
      setMessage('검색어를 입력하세요.');
      return;
    }
    const found = initialTickets.find(ticket => [ticket.id, ticket.rfid, ticket.holder].some(value => value.includes(query.trim())));
    setMessage(found ? `${found.holder} · ${found.grade} · ${found.status} · RFID ${found.rfid}` : '일치하는 티켓/RFID가 없습니다.');
  };

  const handleManualEntry = () => {
    addEntryLog('성공', '관리자 수동 입장 처리');
    setMessage('수동 입장 처리 완료');
  };

  const handleReentry = () => {
    addEntryLog('재입장', '관리자 재입장 허용');
    setMessage('재입장 허용 로그가 추가되었습니다.');
  };

  return (
    <div className="page-content">
      <Hero badge="ENTRY CONTROL" title="입장관리" description="게이트별 입장 상태, RFID 태그 결과, 재입장과 실패 사유를 현장에서 확인합니다." sideTitle="현재 입장" sideDescription={`${totalEntered.toLocaleString()}명`} />

      <div className="ops-kpi-grid">
        <OpsKpi label="총 입장" value={totalEntered.toLocaleString()} sub="전 게이트 누적" />
        <OpsKpi label="입장 실패" value={totalFailed.toLocaleString()} sub="RFID/권한 오류" tone="warn" />
        <OpsKpi label="재입장" value={logs.filter(log => log.result === '재입장').length.toLocaleString()} sub="허용 정책 적용" />
        <OpsKpi label="운영 게이트" value={`${gates.filter(gate => gate.status === '운영중' || gate.status === '혼잡').length}/${gates.length}`} sub="실시간 운영 상태" />
      </div>

      <div className="ops-grid">
        <Panel title="게이트 상태" subtitle="게이트별 입장량과 태그 상태">
          <div className="gate-grid">
            {gates.map(gate => (
              <div key={gate.name} className={`gate-card ${statusClass(gate.status)}`}>
                <div><b>{gate.name}</b><span>{gate.status}</span></div>
                <strong>{gate.entered.toLocaleString()}</strong>
                <p>실패 {gate.failed}건 · 마지막 태그 {gate.lastTag}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="수동 처리" subtitle="RFID 또는 티켓번호로 현장 확인">
          <div className="manual-box">
            <input placeholder="RFID ID / 티켓번호 / 이름 검색" value={query} onChange={event => setQuery(event.target.value)} />
            <div className="manual-actions">
              <button onClick={handleLookup}>조회</button>
              <button onClick={handleManualEntry}>수동 입장</button>
              <button onClick={handleReentry}>재입장 허용</button>
            </div>
            <div className="ops-alert">{message}</div>
          </div>
        </Panel>
      </div>

      <Panel title="실시간 입장 로그" subtitle="최근 태그 결과와 실패 사유">
        <OpsTable headers={['시간', '게이트', '사용자', '등급', 'RFID', '결과', '사유']}>
          {logs.map(log => (
            <tr key={log.id}>
              <td>{log.time}</td><td>{log.gate}</td><td><b>{log.user}</b></td><td>{log.ticket}</td><td>{log.rfid}</td><td><StatusPill status={log.result} /></td><td>{log.reason}</td>
            </tr>
          ))}
        </OpsTable>
      </Panel>
    </div>
  );
};

export const TicketManagementPage: React.FC = () => {
  const [ticketList, setTicketList] = useState(initialTickets);
  const [selectedTicketId, setSelectedTicketId] = useState(initialTickets[0].id);
  const [filter, setFilter] = useState<'전체' | TicketStatus>('전체');
  const filteredTickets = filter === '전체' ? ticketList : ticketList.filter(ticket => ticket.status === filter);
  const selectedTicket = ticketList.find(ticket => ticket.id === selectedTicketId) || ticketList[0];

  const updateTicket = (patch: Partial<Ticket>) => {
    setTicketList(prev => prev.map(ticket => ticket.id === selectedTicket.id ? { ...ticket, ...patch } : ticket));
  };

  const connectRfid = () => {
    const nextRfid = selectedTicket.rfid === '미연결' ? `RF-${Math.random().toString(36).slice(2, 7).toUpperCase()}` : selectedTicket.rfid;
    updateTicket({ rfid: nextRfid, status: selectedTicket.status === '차단' ? selectedTicket.status : '미사용' });
  };

  const reissueTicket = () => {
    updateTicket({ rfid: `RF-RE-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, status: '미사용', lastEntry: '-' });
  };

  const blockTicket = () => {
    updateTicket({ status: '차단' });
  };

  return (
    <div className="page-content">
      <Hero badge="TICKET & RFID" title="티켓 관리" description="티켓 권한, RFID 팔찌 연결 상태, 입장 가능 일자와 구역 권한을 관리합니다." sideTitle="RFID 연결" sideDescription={`${ticketList.filter(ticket => ticket.rfid !== '미연결').length}/${ticketList.length}건`} />

      <div className="ticket-layout">
        <Panel title="티켓 목록" subtitle="상태별 필터와 티켓 상세 확인" action={
          <select className="ops-select" value={filter} onChange={event => setFilter(event.target.value as '전체' | TicketStatus)}>
            <option value="전체">전체</option><option value="미사용">미사용</option><option value="입장완료">입장완료</option><option value="취소">취소</option><option value="차단">차단</option><option value="분실">분실</option>
          </select>
        }>
          <OpsTable headers={['티켓번호', '소유자', '등급', '일자', '상태', 'RFID']}>
            {filteredTickets.map(ticket => (
              <tr key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)} className={selectedTicketId === ticket.id ? 'selected-row' : ''}>
                <td><b>{ticket.id}</b></td><td>{ticket.holder}</td><td>{ticket.grade}</td><td>{ticket.day}</td><td><StatusPill status={ticket.status} /></td><td>{ticket.rfid}</td>
              </tr>
            ))}
          </OpsTable>
        </Panel>

        <Panel title="티켓 상세" subtitle="RFID 연결과 권한 처리">
          <div className="ticket-detail">
            <h3>{selectedTicket.id}</h3>
            <p>{selectedTicket.holder} · {selectedTicket.grade}</p>
            <div className="detail-list">
              <span>상태 <b>{selectedTicket.status}</b></span><span>RFID <b>{selectedTicket.rfid}</b></span><span>입장 가능일 <b>{selectedTicket.day}</b></span><span>접근 구역 <b>{selectedTicket.zones}</b></span><span>최근 입장 <b>{selectedTicket.lastEntry}</b></span>
            </div>
            <div className="detail-actions">
              <button onClick={connectRfid}>RFID 연결</button>
              <button onClick={reissueTicket}>재발급</button>
              <button className="danger" onClick={blockTicket}>차단</button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};

export const PointPaymentPage: React.FC = () => {
  const [tab, setTab] = useState<'결제 내역' | '사용 내역' | '잔액/팔찌' | '환불/취소'>('결제 내역');
  const [paymentList, setPaymentList] = useState(initialPayments);
  const [wristbandList, setWristbandList] = useState(initialWristbands);
  const totalPaid = paymentList.reduce((sum, item) => sum + item.paid, 0);
  const totalCharged = paymentList.reduce((sum, item) => sum + item.charged, 0);
  const totalUsed = paymentList.reduce((sum, item) => sum + item.used, 0);
  const totalBalance = wristbandList.reduce((sum, item) => sum + item.balance, 0);
  const riskItems = useMemo(() => paymentList.filter(item => item.status === '오류' || item.status === '환불대기'), [paymentList]);

  const addPaymentRecord = (record: PaymentRecord) => setPaymentList(prev => [record, ...prev]);

  const adjustPoint = () => {
    const target = wristbandList.find(item => item.status === '연결완료') || wristbandList[0];
    const amount = 10000;
    setWristbandList(prev => prev.map(item => item.rfid === target.rfid ? { ...item, balance: item.balance + amount, lastUsed: `관리자 조정 · ${nowTime()}` } : item));
    addPaymentRecord({ id: `ADJ-${Date.now()}`, user: target.user, rfid: target.rfid, pgApproval: '-', booth: '관리자 포인트 조정', paid: 0, charged: amount, used: 0, balance: target.balance + amount, status: '충전완료', time: nowTime() });
  };

  const approveRefund = () => {
    setPaymentList(prev => prev.map(item => item.status === '환불대기' ? { ...item, status: '환불완료', time: nowTime() } : item));
  };

  const lockLostWristband = () => {
    const target = wristbandList.find(item => item.status === '연결완료') || wristbandList[0];
    setWristbandList(prev => prev.map(item => item.rfid === target.rfid ? { ...item, status: '분실잠금', lastUsed: `잠금 처리 · ${nowTime()}` } : item));
  };

  return (
    <div className="page-content">
      <Hero badge="POINT PAYMENT LEDGER" title="요금 관리" description="PG 결제, PLAYTAP 포인트 충전, RFID 사용, 잔액, 환불/취소 상태를 추적합니다." sideTitle="미사용 잔액" sideDescription={`₩${totalBalance.toLocaleString()}`} />

      <div className="ops-kpi-grid">
        <OpsKpi label="PG 결제액" value={`₩${totalPaid.toLocaleString()}`} sub="승인 기준" />
        <OpsKpi label="포인트 충전" value={`₩${totalCharged.toLocaleString()}`} sub="전환 완료" />
        <OpsKpi label="RFID 사용" value={`₩${totalUsed.toLocaleString()}`} sub="현장 태그 결제" />
        <OpsKpi label="확인 필요" value={`${riskItems.length}건`} sub="오류/환불대기" tone="warn" />
      </div>

      <div className="ledger-tabs">
        {(['결제 내역', '사용 내역', '잔액/팔찌', '환불/취소'] as const).map(name => <button key={name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>{name}</button>)}
      </div>

      {tab === '잔액/팔찌' ? (
        <Panel title="RFID 팔찌 연결 및 잔액" subtitle="사용자 계정과 RFID 팔찌의 포인트 상태">
          <OpsTable headers={['사용자', 'RFID', '잔액', '연결 상태', '최근 사용']}>
            {wristbandList.map(item => <tr key={`${item.user}-${item.rfid}`}><td><b>{item.user}</b></td><td>{item.rfid}</td><td>₩{item.balance.toLocaleString()}</td><td><StatusPill status={item.status} /></td><td>{item.lastUsed}</td></tr>)}
          </OpsTable>
        </Panel>
      ) : (
        <Panel title={tab} subtitle="PG 결제부터 RFID 포인트 사용까지 한 흐름으로 추적">
          <OpsTable headers={['ID', '사용자', 'RFID', 'PG 승인번호', '부스/구분', '결제', '충전', '사용', '잔액', '상태', '시간']}>
            {paymentList.filter(item => {
              if (tab === '결제 내역') return item.paid > 0 || item.charged > 0;
              if (tab === '사용 내역') return item.used > 0;
              return item.status === '환불대기' || item.status === '환불완료' || item.status === '오류';
            }).map(item => (
              <tr key={item.id}>
                <td><b>{item.id}</b></td><td>{item.user}</td><td>{item.rfid}</td><td>{item.pgApproval}</td><td>{item.booth}</td><td>₩{item.paid.toLocaleString()}</td><td>₩{item.charged.toLocaleString()}</td><td>₩{item.used.toLocaleString()}</td><td>₩{item.balance.toLocaleString()}</td><td><StatusPill status={item.status} /></td><td>{item.time}</td>
              </tr>
            ))}
          </OpsTable>
        </Panel>
      )}

      <div className="ops-grid">
        <Panel title="운영 경고" subtitle="관리자 확인이 필요한 결제/포인트 상태">
          <div className="warning-list"><div>결제 성공 후 포인트 미충전 <b>{paymentList.filter(item => item.status === '오류').length}건</b></div><div>포인트 충전 후 RFID 미연결 <b>{wristbandList.filter(item => item.status === '미연결').length}건</b></div><div>환불 요청 건 포인트 사용 여부 확인 <b>{paymentList.filter(item => item.status === '환불대기').length}건</b></div></div>
        </Panel>
        <Panel title="관리 액션" subtitle="사용자 단위 현장 지원 및 환불 처리">
          <div className="manual-actions stacked">
            <button onClick={adjustPoint}>포인트 수동 조정</button>
            <button onClick={approveRefund}>환불 승인</button>
            <button onClick={lockLostWristband}>분실 팔찌 잠금</button>
          </div>
        </Panel>
      </div>
    </div>
  );
};

const OpsKpi: React.FC<{ label: string; value: string; sub: string; tone?: 'warn' }> = ({ label, value, sub, tone }) => <div className={`ops-kpi ${tone === 'warn' ? 'warn' : ''}`}><p>{label}</p><b>{value}</b><span>{sub}</span></div>;

const OpsTable: React.FC<{ headers: string[]; children: React.ReactNode }> = ({ headers, children }) => <div className="ops-table-wrap"><table className="ops-table"><thead><tr>{headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;

const StatusPill: React.FC<{ status: string }> = ({ status }) => <span className={`ops-status ${statusClass(status)}`}>{status}</span>;

const statusClass = (status: string) => {
  if (['운영중', '성공', '입장완료', '결제완료', '충전완료', '사용완료', '연결완료'].includes(status)) return 'ok';
  if (['혼잡', '재입장', '미사용', '환불대기', '준비중', '재발급필요', '미연결'].includes(status)) return 'wait';
  if (['점검중', '마감', '실패', '취소', '차단', '분실', '오류', '분실잠금'].includes(status)) return 'danger';
  return 'neutral';
};
