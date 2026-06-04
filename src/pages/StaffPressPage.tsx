import React, { useMemo, useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './StaffPressPage.css';

type StaffRole = 'AAA' | 'MANAGER' | 'STAFF' | 'PRESS';
type AccountStatus = '활성' | '비활성' | '정지';
type PassStatus = '발급완료' | '미발급' | '재발급필요' | '회수완료';

interface StaffAccount {
  id: string;
  name: string;
  role: StaffRole;
  team: string;
  zone: string;
  phone: string;
  email: string;
  rfid: string;
  passStatus: PassStatus;
  accountStatus: AccountStatus;
  lastCheckIn: string;
  memo: string;
}

const initialAccounts: StaffAccount[] = [
  {
    id: 'ADM-001',
    name: '총괄 관리자',
    role: 'AAA',
    team: '운영본부',
    zone: '전체 구역',
    phone: '010-9000-0001',
    email: 'admin@playtap.kr',
    rfid: 'RF-ADM001',
    passStatus: '발급완료',
    accountStatus: '활성',
    lastCheckIn: '오늘 13:40',
    memo: '전체 현장 출입 가능',
  },
  {
    id: 'MGR-014',
    name: '게이트 매니저',
    role: 'MANAGER',
    team: '입장운영',
    zone: 'Gate A/B',
    phone: '010-9000-0014',
    email: 'gate.manager@playtap.kr',
    rfid: 'RF-MGR014',
    passStatus: '발급완료',
    accountStatus: '활성',
    lastCheckIn: '오늘 12:11',
    memo: '게이트 입장 지원과 현장 재입장 안내 담당',
  },
  {
    id: 'STF-042',
    name: '운영스태프 42',
    role: 'STAFF',
    team: '현장지원',
    zone: 'F&B A',
    phone: '010-9000-0042',
    email: 'staff42@playtap.kr',
    rfid: 'RF-ST042',
    passStatus: '재발급필요',
    accountStatus: '활성',
    lastCheckIn: '어제 21:02',
    memo: '팔찌 훼손으로 재발급 요청',
  },
  {
    id: 'PRS-008',
    name: '프레스 08',
    role: 'PRESS',
    team: '미디어',
    zone: '프레스존',
    phone: '010-9000-1008',
    email: 'press08@media.kr',
    rfid: '미발급',
    passStatus: '미발급',
    accountStatus: '비활성',
    lastCheckIn: '-',
    memo: '승인 후 프레스 출입권 발급 필요',
  },
];

export const StaffPressPage: React.FC = () => {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [selectedId, setSelectedId] = useState(initialAccounts[0].id);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'전체' | StaffRole>('전체');

  const selected = accounts.find(account => account.id === selectedId) || accounts[0];
  const filteredAccounts = useMemo(() => {
    return accounts.filter(account => {
      const matchesRole = roleFilter === '전체' || account.role === roleFilter;
      const target = `${account.id} ${account.name} ${account.team} ${account.zone} ${account.email} ${account.phone}`;
      return matchesRole && target.toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [accounts, query, roleFilter]);

  const updateAccount = (id: string, patch: Partial<StaffAccount>) => {
    setAccounts(prev => prev.map(account => account.id === id ? { ...account, ...patch } : account));
  };

  const issuePass = () => {
    updateAccount(selected.id, {
      rfid: selected.rfid === '미발급' ? `RF-${selected.role}-${Math.random().toString(36).slice(2, 5).toUpperCase()}` : selected.rfid,
      passStatus: '발급완료',
      accountStatus: '활성',
      memo: `${selected.memo}\n현장 출입권 발급 완료`,
    });
  };

  const reissuePass = () => {
    updateAccount(selected.id, {
      rfid: `RF-RE-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      passStatus: '발급완료',
      accountStatus: '활성',
      memo: `${selected.memo}\n출입권 재발급 처리`,
    });
  };

  const revokePass = () => {
    updateAccount(selected.id, {
      passStatus: '회수완료',
      memo: `${selected.memo}\n현장 출입권 회수 처리`,
    });
  };

  return (
    <div className="page-content">
      <Hero
        badge="FIELD ACCESS"
        title="관리자 및 프레스 관리"
        description="운영 관리자, 스태프, 프레스의 현장 배정 구역과 RFID 출입권 발급 상태를 관리합니다. 시스템 메뉴 권한은 관리자 설정에서 관리합니다."
        sideTitle="출입권 발급"
        sideDescription={`${accounts.filter(account => account.passStatus === '발급완료').length}/${accounts.length}명`}
      />

      <div className="staff-kpi-grid">
        <StaffKpi label="관리자" value={accounts.filter(account => account.role === 'AAA' || account.role === 'MANAGER').length.toString()} sub="운영본부/게이트" />
        <StaffKpi label="스태프" value={accounts.filter(account => account.role === 'STAFF').length.toString()} sub="현장 지원" />
        <StaffKpi label="프레스" value={accounts.filter(account => account.role === 'PRESS').length.toString()} sub="미디어 출입" />
        <StaffKpi label="처리 필요" value={accounts.filter(account => account.passStatus !== '발급완료').length.toString()} sub="미발급/재발급/회수" warn />
      </div>

      <div className="staff-layout">
        <Panel
          title="출입 인력 목록"
          subtitle="역할, 담당 구역, RFID 출입권 상태 기준 관리"
          action={
            <select className="staff-select" value={roleFilter} onChange={event => setRoleFilter(event.target.value as '전체' | StaffRole)}>
              <option value="전체">전체</option>
              <option value="AAA">AAA</option>
              <option value="MANAGER">MANAGER</option>
              <option value="STAFF">STAFF</option>
              <option value="PRESS">PRESS</option>
            </select>
          }
        >
          <div className="staff-search">
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="이름 / 계정 ID / 담당 구역 / 이메일 검색" />
          </div>
          <div className="staff-table-wrap">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>인력</th>
                  <th>역할</th>
                  <th>배정</th>
                  <th>출입권</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map(account => (
                  <tr key={account.id} onClick={() => setSelectedId(account.id)} className={selected.id === account.id ? 'selected-row' : ''}>
                    <td><b>{account.name}</b><span>{account.id}</span></td>
                    <td><StaffStatus status={account.role} /></td>
                    <td>{account.team}<span>{account.zone}</span></td>
                    <td><StaffStatus status={account.passStatus} /></td>
                    <td><StaffStatus status={account.accountStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="출입권 상세" subtitle="선택 인력의 현장 출입권과 담당 구역">
          <div className="staff-detail">
            <div className="staff-profile-head">
              <div className="staff-avatar">{selected.role}</div>
              <div>
                <h3>{selected.name}</h3>
                <p>{selected.email}</p>
              </div>
              <StaffStatus status={selected.accountStatus} />
            </div>

            <div className="staff-detail-list">
              <span>계정 ID <b>{selected.id}</b></span>
              <span>전화번호 <b>{selected.phone}</b></span>
              <span>담당 팀 <b>{selected.team}</b></span>
              <span>담당 구역 <b>{selected.zone}</b></span>
              <span>RFID/출입권 <b>{selected.rfid} · {selected.passStatus}</b></span>
              <span>최근 현장 확인 <b>{selected.lastCheckIn}</b></span>
            </div>

            <div className="notice">
              메뉴 접근 권한, 로그인 잠금, 계정 비활성화는 관리자 설정에서 처리합니다.
            </div>

            <div className="staff-actions">
              <button onClick={issuePass}>출입권 발급</button>
              <button onClick={reissuePass}>재발급</button>
              <button className="danger" onClick={revokePass}>출입권 회수</button>
            </div>

            <label className="staff-memo">
              <span>현장 메모</span>
              <textarea value={selected.memo} rows={5} onChange={event => updateAccount(selected.id, { memo: event.target.value })} />
            </label>
          </div>
        </Panel>
      </div>
    </div>
  );
};

const StaffKpi: React.FC<{ label: string; value: string; sub: string; warn?: boolean }> = ({ label, value, sub, warn }) => (
  <div className={`staff-kpi ${warn ? 'warn' : ''}`}>
    <p>{label}</p>
    <b>{value}</b>
    <span>{sub}</span>
  </div>
);

const StaffStatus: React.FC<{ status: string }> = ({ status }) => (
  <span className={`staff-status ${staffStatusClass(status)}`}>{status}</span>
);

const staffStatusClass = (status: string) => {
  if (['AAA', 'MANAGER', '활성', '발급완료'].includes(status)) return 'ok';
  if (['STAFF', 'PRESS', '미발급', '재발급필요'].includes(status)) return 'wait';
  if (['비활성', '정지', '회수완료'].includes(status)) return 'danger';
  return 'neutral';
};
