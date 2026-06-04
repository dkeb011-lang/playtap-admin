import React, { useMemo, useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './AdminSettingsPage.css';

type AdminRole = 'AAA' | 'MANAGER' | 'STAFF' | 'PRESS';
type AdminStatus = '활성' | '초대 대기' | '잠금' | '비활성';
type SettingsTab = '계정' | '권한' | '보안' | '운영 정책' | '감사 로그';

interface AdminAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AdminRole;
  status: AdminStatus;
  events: string[];
  lastLogin: string;
  tempPassword?: string;
  mustChangePassword: boolean;
  memo: string;
  permissions: string[];
}

interface InviteForm {
  name: string;
  email: string;
  phone: string;
  role: AdminRole;
  event: string;
  tempPassword: string;
  activateNow: boolean;
}

interface AuditLog {
  time: string;
  actor: string;
  target: string;
  action: string;
  level: string;
}

interface SecurityPolicy {
  twoFactor: boolean;
  sessionMinutes: number;
  loginFailLimit: number;
  ipLimit: boolean;
}

interface OperationPolicy {
  reentryAllowed: boolean;
  refundCloseHour: string;
  settlementCloseHour: string;
  crowdWarnRate: number;
  crowdBlockRate: number;
}

const permissionOptions = [
  '대시보드 조회',
  '입장 수동 처리',
  '티켓 수정',
  '포인트 환불',
  '정산 승인',
  '공지 등록',
  '혼잡 통제',
  '관리자 초대',
];

const defaultPermissionsByRole: Record<AdminRole, string[]> = {
  AAA: permissionOptions,
  MANAGER: ['대시보드 조회', '입장 수동 처리', '티켓 수정', '포인트 환불', '혼잡 통제'],
  STAFF: ['대시보드 조회', '입장 수동 처리'],
  PRESS: ['대시보드 조회'],
};

const initialAccounts: AdminAccount[] = [
  {
    id: 'ADM-001',
    name: '김민재',
    email: 'minjae@playtap.io',
    phone: '010-1234-8821',
    role: 'AAA',
    status: '활성',
    events: ['서강대학교 대동제', '인천 펜타포트'],
    lastLogin: '오늘 13:42',
    mustChangePassword: false,
    memo: '전체 운영 총괄 관리자',
    permissions: permissionOptions,
  },
  {
    id: 'ADM-014',
    name: '박서연',
    email: 'ops.manager@playtap.io',
    phone: '010-8291-0044',
    role: 'MANAGER',
    status: '활성',
    events: ['서강대학교 대동제'],
    lastLogin: '오늘 12:18',
    mustChangePassword: false,
    memo: '입장, 티켓, 포인트 현장 운영',
    permissions: defaultPermissionsByRole.MANAGER,
  },
  {
    id: 'ADM-028',
    name: '현장 STAFF 12',
    email: 'staff12@playtap.io',
    phone: '010-4411-7810',
    role: 'STAFF',
    status: '잠금',
    events: ['서강대학교 대동제'],
    lastLogin: '어제 21:10',
    mustChangePassword: false,
    memo: '로그인 실패 5회로 자동 잠금',
    permissions: defaultPermissionsByRole.STAFF,
  },
  {
    id: 'ADM-033',
    name: 'PRESS 계정',
    email: 'press@playtap.io',
    phone: '010-0000-9011',
    role: 'PRESS',
    status: '비활성',
    events: ['인천 펜타포트'],
    lastLogin: '2026.05.29 10:02',
    mustChangePassword: false,
    memo: '조회 전용 임시 계정',
    permissions: defaultPermissionsByRole.PRESS,
  },
];

const initialAuditLogs: AuditLog[] = [
  { time: '14:42', actor: '김민재', target: 'ADM-014', action: '포인트 환불 권한 추가', level: '보안' },
  { time: '14:18', actor: '박서연', target: 'Gate B', action: '혼잡 통제 상태 변경', level: '운영' },
  { time: '13:57', actor: '김민재', target: '정산 정책', action: '정산 마감 시간을 23:00으로 변경', level: '정책' },
  { time: '12:11', actor: '시스템', target: 'ADM-028', action: '로그인 실패 누적으로 계정 잠금', level: '보안' },
];

const emptyInvite: InviteForm = {
  name: '',
  email: '',
  phone: '',
  role: 'MANAGER',
  event: '서강대학교 대동제',
  tempPassword: '',
  activateNow: false,
};

const nowLabel = () => new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
const createTempPassword = () => `PT-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

export const AdminSettingsPage: React.FC = () => {
  const [tab, setTab] = useState<SettingsTab>('계정');
  const [accounts, setAccounts] = useState(initialAccounts);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [selectedId, setSelectedId] = useState(initialAccounts[0].id);
  const [isInviting, setIsInviting] = useState(false);
  const [invite, setInvite] = useState<InviteForm>(emptyInvite);
  const [inviteMessage, setInviteMessage] = useState('초대할 관리자의 기본 정보를 입력하세요.');
  const [security, setSecurity] = useState<SecurityPolicy>({
    twoFactor: true,
    sessionMinutes: 30,
    loginFailLimit: 5,
    ipLimit: false,
  });
  const [operation, setOperation] = useState<OperationPolicy>({
    reentryAllowed: true,
    refundCloseHour: '22:00',
    settlementCloseHour: '23:00',
    crowdWarnRate: 85,
    crowdBlockRate: 95,
  });

  const selected = accounts.find(account => account.id === selectedId) || accounts[0];
  const lockedCount = accounts.filter(account => account.status === '잠금').length;
  const activeCount = accounts.filter(account => account.status === '활성').length;
  const pendingCount = accounts.filter(account => account.status === '초대 대기').length;
  const roleCount = new Set(accounts.map(account => account.role)).size;

  const riskLogs = useMemo(() => auditLogs.filter(log => log.level === '보안').length, [auditLogs]);

  const updateSelected = (patch: Partial<AdminAccount>) => {
    setAccounts(prev => prev.map(account => account.id === selected.id ? { ...account, ...patch } : account));
  };

  const togglePermission = (permission: string) => {
    const nextPermissions = selected.permissions.includes(permission)
      ? selected.permissions.filter(item => item !== permission)
      : [...selected.permissions, permission];
    updateSelected({ permissions: nextPermissions });
  };

  const startInvite = () => {
    setTab('계정');
    setIsInviting(true);
    setInvite(emptyInvite);
    setInviteMessage('초대할 관리자의 기본 정보를 입력하세요.');
  };

  const cancelInvite = () => {
    setIsInviting(false);
    setInvite(emptyInvite);
    setInviteMessage('초대가 취소되었습니다.');
  };

  const submitInvite = () => {
    if (!invite.name.trim() || !invite.email.trim()) {
      setInviteMessage('이름과 이메일은 필수입니다.');
      return;
    }

    const tempPassword = invite.tempPassword.trim() || createTempPassword();
    const nextNumber = accounts.length + 1;
    const nextId = `ADM-${String(100 + nextNumber).padStart(3, '0')}`;
    const status: AdminStatus = invite.activateNow ? '활성' : '초대 대기';
    const newAccount: AdminAccount = {
      id: nextId,
      name: invite.name.trim(),
      email: invite.email.trim(),
      phone: invite.phone.trim() || '미입력',
      role: invite.role,
      status,
      events: [invite.event],
      lastLogin: status === '활성' ? '초대 직후 활성화' : '초대 메일 발송 대기',
      tempPassword,
      mustChangePassword: true,
      memo: status === '활성'
        ? `관리자 초대 후 즉시 활성화됨\n임시 비밀번호: ${tempPassword}\n최초 로그인 시 비밀번호 변경 필요`
        : `초대 링크 발급: INV-${Math.random().toString(36).slice(2, 8).toUpperCase()}\n임시 비밀번호: ${tempPassword}\n최초 로그인 시 비밀번호 변경 필요`,
      permissions: defaultPermissionsByRole[invite.role],
    };

    setAccounts(prev => [newAccount, ...prev]);
    setSelectedId(nextId);
    setAuditLogs(prev => [
      { time: nowLabel(), actor: '김민재', target: nextId, action: `${invite.role} 관리자 초대 생성`, level: '보안' },
      ...prev,
    ]);
    setIsInviting(false);
    setInvite(emptyInvite);
    setInviteMessage(`${newAccount.name} 계정이 ${status} 상태로 추가되었습니다. 임시 비밀번호: ${tempPassword}`);
  };

  const unlockAccount = () => updateSelected({ status: '활성', memo: '관리자 수동 잠금 해제' });
  const lockAccount = () => updateSelected({ status: '잠금', memo: '관리자 수동 잠금 처리' });

  return (
    <div className="page-content">
      <Hero
        badge="ADMIN SETTINGS"
        title="관리자 설정"
        description="관리자 로그인 계정, 메뉴 권한 그룹, 보안 정책, 운영 기준, 감사 로그를 관리합니다. 현장 RFID 출입권은 관리자 및 프레스 관리에서 처리합니다."
        sideTitle={`${activeCount}명 활성`}
        sideDescription={`초대 대기 ${pendingCount}명 · 잠금 ${lockedCount}명`}
      />

      <div className="admin-kpi-grid">
        <AdminKpi label="활성 관리자" value={`${activeCount}명`} sub="접속 가능 계정" />
        <AdminKpi label="초대 대기" value={`${pendingCount}명`} sub="메일/링크 발송 필요" tone={pendingCount > 0 ? 'warn' : undefined} />
        <AdminKpi label="권한 그룹" value={`${roleCount}개`} sub="AAA/MANAGER/STAFF/PRESS" />
        <AdminKpi label="보안 이벤트" value={`${riskLogs}건`} sub="최근 감사 로그" tone="warn" />
      </div>

      <div className="admin-tabs">
        {(['계정', '권한', '보안', '운영 정책', '감사 로그'] as const).map(name => (
          <button key={name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </div>

      {(tab === '계정' || tab === '권한') && (
        <div className="admin-layout">
          <Panel
            title="시스템 관리자 계정"
            subtitle="관리자별 로그인 역할, 접근 행사, 계정 상태"
            action={<button className="admin-add-btn" onClick={startInvite}>+ 관리자 초대</button>}
          >
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>관리자</th>
                    <th>역할</th>
                    <th>상태</th>
                    <th>접근 행사</th>
                    <th>최근 로그인</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(account => (
                    <tr key={account.id} className={!isInviting && selected.id === account.id ? 'selected-row' : ''} onClick={() => {
                      setIsInviting(false);
                      setSelectedId(account.id);
                    }}>
                      <td><b>{account.name}</b><span>{account.email}</span></td>
                      <td>{account.role}</td>
                      <td><StatusPill status={account.status} /></td>
                      <td>{account.events.join(', ')}</td>
                      <td>{account.lastLogin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          {isInviting ? (
            <Panel title="신규 관리자 초대" subtitle="로그인 계정 생성과 기본 권한 자동 적용">
              <div className="invite-form">
                <label className="admin-field">
                  <span>이름</span>
                  <input value={invite.name} onChange={event => setInvite(prev => ({ ...prev, name: event.target.value }))} placeholder="예: 운영 매니저" />
                </label>
                <label className="admin-field">
                  <span>이메일</span>
                  <input value={invite.email} onChange={event => setInvite(prev => ({ ...prev, email: event.target.value }))} placeholder="manager@playtap.io" />
                </label>
                <label className="admin-field">
                  <span>전화번호</span>
                  <input value={invite.phone} onChange={event => setInvite(prev => ({ ...prev, phone: event.target.value }))} placeholder="010-0000-0000" />
                </label>
                <label className="admin-field">
                  <span>역할 등급</span>
                  <select value={invite.role} onChange={event => setInvite(prev => ({ ...prev, role: event.target.value as AdminRole }))}>
                    <option value="AAA">AAA 전체 관리자</option>
                    <option value="MANAGER">MANAGER 운영 관리자</option>
                    <option value="STAFF">STAFF 현장 스태프</option>
                    <option value="PRESS">PRESS 조회 계정</option>
                  </select>
                </label>
                <label className="admin-field">
                  <span>접근 행사</span>
                  <select value={invite.event} onChange={event => setInvite(prev => ({ ...prev, event: event.target.value }))}>
                    <option value="서강대학교 대동제">서강대학교 대동제</option>
                    <option value="인천 펜타포트">인천 펜타포트</option>
                    <option value="전체 행사">전체 행사</option>
                  </select>
                </label>
                <label className="admin-field">
                  <span>임시 비밀번호</span>
                  <div className="password-row">
                    <input value={invite.tempPassword} onChange={event => setInvite(prev => ({ ...prev, tempPassword: event.target.value }))} placeholder="비워두면 자동 생성" />
                    <button type="button" onClick={() => setInvite(prev => ({ ...prev, tempPassword: createTempPassword() }))}>자동 생성</button>
                  </div>
                </label>
                <label className="invite-toggle">
                  <input type="checkbox" checked={invite.activateNow} onChange={event => setInvite(prev => ({ ...prev, activateNow: event.target.checked }))} />
                  초대 즉시 활성화
                </label>
                <div className="invite-preview">
                  <b>기본 권한</b>
                  <p>{defaultPermissionsByRole[invite.role].join(', ')}</p>
                </div>
                <div className="admin-note">
                  <b>초대 상태</b>
                  <p>{inviteMessage}</p>
                </div>
                <div className="admin-actions">
                  <button onClick={submitInvite}>초대 생성</button>
                  <button className="danger" onClick={cancelInvite}>취소</button>
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title="로그인 권한 상세" subtitle="관리자 콘솔 메뉴 접근과 계정 보안 상태 조정">
              <div className="admin-profile-head">
                <div className="admin-avatar">{selected.role}</div>
                <div>
                  <h3>{selected.name}</h3>
                <p>{selected.id} · {selected.phone}</p>
                </div>
                <StatusPill status={selected.status} />
              </div>

              <label className="admin-field">
                <span>역할 등급</span>
                <select value={selected.role} onChange={event => {
                  const role = event.target.value as AdminRole;
                  updateSelected({ role, permissions: defaultPermissionsByRole[role] });
                }}>
                  <option value="AAA">AAA 전체 관리자</option>
                  <option value="MANAGER">MANAGER 운영 관리자</option>
                  <option value="STAFF">STAFF 현장 스태프</option>
                  <option value="PRESS">PRESS 조회 계정</option>
                </select>
              </label>

              <div className="permission-matrix">
                {permissionOptions.map(permission => (
                  <label key={permission} className={selected.permissions.includes(permission) ? 'checked' : ''}>
                    <input type="checkbox" checked={selected.permissions.includes(permission)} onChange={() => togglePermission(permission)} />
                    {permission}
                  </label>
                ))}
              </div>

              <div className="credential-box">
                <b>로그인 정보</b>
                <p>ID: {selected.email}</p>
                <p>임시 비밀번호: {selected.tempPassword || '설정된 임시 비밀번호 없음'}</p>
                <p>{selected.mustChangePassword ? '최초 로그인 시 비밀번호 변경 필요' : '비밀번호 변경 완료'}</p>
              </div>

              <div className="admin-actions">
                {selected.status === '잠금' ? (
                  <button className="release" onClick={unlockAccount}>잠금 해제</button>
                ) : (
                  <button className="danger" onClick={lockAccount}>계정 잠금</button>
                )}
                <button onClick={() => updateSelected({ status: selected.status === '비활성' ? '활성' : '비활성' })}>
                  {selected.status === '비활성' ? '계정 활성화' : '계정 비활성화'}
                </button>
              </div>

              <div className="admin-note">
                <b>운영 메모</b>
                <p>{selected.memo}</p>
              </div>
            </Panel>
          )}
        </div>
      )}

      {tab === '보안' && (
        <Panel title="보안 설정" subtitle="로그인, 세션, 접근 제한 정책">
          <div className="settings-grid">
            <ToggleRow label="2단계 인증 필수" value={security.twoFactor} onChange={value => setSecurity(prev => ({ ...prev, twoFactor: value }))} />
            <ToggleRow label="IP 접근 제한" value={security.ipLimit} onChange={value => setSecurity(prev => ({ ...prev, ipLimit: value }))} />
            <NumberRow label="세션 만료 시간" suffix="분" value={security.sessionMinutes} onChange={value => setSecurity(prev => ({ ...prev, sessionMinutes: value }))} />
            <NumberRow label="로그인 실패 잠금 기준" suffix="회" value={security.loginFailLimit} onChange={value => setSecurity(prev => ({ ...prev, loginFailLimit: value }))} />
          </div>
        </Panel>
      )}

      {tab === '운영 정책' && (
        <Panel title="운영 정책" subtitle="입장, 환불, 정산, 혼잡도 기준">
          <div className="settings-grid">
            <ToggleRow label="재입장 허용" value={operation.reentryAllowed} onChange={value => setOperation(prev => ({ ...prev, reentryAllowed: value }))} />
            <TextRow label="포인트 환불 마감" value={operation.refundCloseHour} onChange={value => setOperation(prev => ({ ...prev, refundCloseHour: value }))} />
            <TextRow label="정산 마감 시간" value={operation.settlementCloseHour} onChange={value => setOperation(prev => ({ ...prev, settlementCloseHour: value }))} />
            <NumberRow label="혼잡 경고 기준" suffix="%" value={operation.crowdWarnRate} onChange={value => setOperation(prev => ({ ...prev, crowdWarnRate: value }))} />
            <NumberRow label="입장 통제 기준" suffix="%" value={operation.crowdBlockRate} onChange={value => setOperation(prev => ({ ...prev, crowdBlockRate: value }))} />
          </div>
        </Panel>
      )}

      {tab === '감사 로그' && (
        <Panel title="감사 로그" subtitle="중요 관리자 액션 추적">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>시간</th>
                  <th>실행자</th>
                  <th>대상</th>
                  <th>액션</th>
                  <th>분류</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={`${log.time}-${log.action}`}>
                    <td>{log.time}</td>
                    <td><b>{log.actor}</b></td>
                    <td>{log.target}</td>
                    <td>{log.action}</td>
                    <td><StatusPill status={log.level} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
};

const AdminKpi: React.FC<{ label: string; value: string; sub: string; tone?: 'warn' }> = ({ label, value, sub, tone }) => (
  <div className={`admin-kpi ${tone === 'warn' ? 'warn' : ''}`}>
    <p>{label}</p>
    <b>{value}</b>
    <span>{sub}</span>
  </div>
);

const StatusPill: React.FC<{ status: string }> = ({ status }) => (
  <span className={`admin-status ${statusClass(status)}`}>{status}</span>
);

const ToggleRow: React.FC<{ label: string; value: boolean; onChange: (value: boolean) => void }> = ({ label, value, onChange }) => (
  <label className="setting-row">
    <span>{label}</span>
    <input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} />
  </label>
);

const NumberRow: React.FC<{ label: string; value: number; suffix: string; onChange: (value: number) => void }> = ({ label, value, suffix, onChange }) => (
  <label className="setting-row">
    <span>{label}</span>
    <div className="setting-input">
      <input type="number" value={value} onChange={event => onChange(Number(event.target.value))} />
      <b>{suffix}</b>
    </div>
  </label>
);

const TextRow: React.FC<{ label: string; value: string; onChange: (value: string) => void }> = ({ label, value, onChange }) => (
  <label className="setting-row">
    <span>{label}</span>
    <div className="setting-input">
      <input value={value} onChange={event => onChange(event.target.value)} />
    </div>
  </label>
);

const statusClass = (status: string) => {
  if (['활성', '운영', '정책'].includes(status)) return 'ok';
  if (['초대 대기', '잠금', '보안'].includes(status)) return 'wait';
  if (['비활성'].includes(status)) return 'danger';
  return 'neutral';
};
