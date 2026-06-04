import React, { useMemo, useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './EntryTicketPages.css';

type SettlementStatus = '정산 대기' | '검수 완료' | '송금 완료' | '보류';
type CrowdStatus = '여유' | '보통' | '혼잡' | '통제';

interface SettlementRow {
  id: string;
  vendor: string;
  category: string;
  sales: number;
  fee: number;
  refund: number;
  status: SettlementStatus;
  updatedAt: string;
}

interface CrowdZone {
  id: string;
  name: string;
  current: number;
  capacity: number;
  status: CrowdStatus;
  action: string;
  updatedAt: string;
}

const settlementRows: SettlementRow[] = [
  { id: 'SET-2401', vendor: 'F&B A 구역', category: '식음료', sales: 45200000, fee: 2260000, refund: 420000, status: '검수 완료', updatedAt: '14:32' },
  { id: 'SET-2402', vendor: 'F&B B 구역', category: '식음료', sales: 31800000, fee: 1590000, refund: 180000, status: '정산 대기', updatedAt: '14:21' },
  { id: 'SET-2403', vendor: 'MD 부스', category: '굿즈', sales: 26850000, fee: 1342500, refund: 0, status: '송금 완료', updatedAt: '13:58' },
  { id: 'SET-2404', vendor: '맥주 코너', category: '주류', sales: 19400000, fee: 970000, refund: 690000, status: '보류', updatedAt: '13:44' },
];

const initialZones: CrowdZone[] = [
  { id: 'main-stage', name: '메인 스테이지', current: 4320, capacity: 5000, status: '혼잡', action: '후문 동선 개방', updatedAt: '14:34' },
  { id: 'gate-a', name: 'Gate A', current: 180, capacity: 500, status: '여유', action: '정상 운영', updatedAt: '14:33' },
  { id: 'fb-a', name: 'F&B A 구역', current: 760, capacity: 1000, status: '보통', action: '대기열 분리', updatedAt: '14:31' },
  { id: 'sub-stage', name: '서브 스테이지', current: 1980, capacity: 2000, status: '통제', action: '입장 일시 제한', updatedAt: '14:30' },
];

const currency = (value: number) => `₩${value.toLocaleString()}`;

export const PointSettlementPage: React.FC = () => {
  const [rows, setRows] = useState(settlementRows);
  const totalSales = rows.reduce((sum, row) => sum + row.sales, 0);
  const totalFee = rows.reduce((sum, row) => sum + row.fee, 0);
  const totalRefund = rows.reduce((sum, row) => sum + row.refund, 0);
  const payable = totalSales - totalFee - totalRefund;

  const pendingRows = useMemo(() => rows.filter(row => row.status === '정산 대기' || row.status === '보류'), [rows]);

  const approvePending = () => {
    setRows(prev => prev.map(row => row.status === '정산 대기' ? { ...row, status: '검수 완료', updatedAt: '지금' } : row));
  };

  const markTransferred = () => {
    setRows(prev => prev.map(row => row.status === '검수 완료' ? { ...row, status: '송금 완료', updatedAt: '지금' } : row));
  };

  return (
    <div className="page-content">
      <Hero
        badge="POINT SETTLEMENT"
        title="포인트 정산 관리"
        description="부스별 포인트 매출, 수수료, 환불 반영 금액을 검수하고 벤더 송금 상태를 관리합니다. 사용자별 결제/환불 처리는 요금 관리에서 처리합니다."
        sideTitle="정산 가능 금액"
        sideDescription={currency(payable)}
      />

      <div className="ops-kpi-grid">
        <OpsKpi label="총 매출" value={currency(totalSales)} sub="부스별 사용 합계" />
        <OpsKpi label="플랫폼 수수료" value={currency(totalFee)} sub="계약 요율 적용" />
        <OpsKpi label="환불/취소" value={currency(totalRefund)} sub="검수 반영 금액" />
        <OpsKpi label="확인 필요" value={`${pendingRows.length}건`} sub="대기/보류 항목" tone="warn" />
      </div>

      <div className="ops-grid">
        <Panel title="정산 내역" subtitle="부스별 매출과 지급 상태">
          <OpsTable headers={['정산 ID', '부스', '구분', '매출', '수수료', '환불', '지급 예정', '상태', '갱신']}>
            {rows.map(row => (
              <tr key={row.id}>
                <td><b>{row.id}</b></td>
                <td>{row.vendor}</td>
                <td>{row.category}</td>
                <td>{currency(row.sales)}</td>
                <td>{currency(row.fee)}</td>
                <td>{currency(row.refund)}</td>
                <td><b>{currency(row.sales - row.fee - row.refund)}</b></td>
                <td><StatusPill status={row.status} /></td>
                <td>{row.updatedAt}</td>
              </tr>
            ))}
          </OpsTable>
        </Panel>

        <Panel title="정산 액션" subtitle="검수 완료와 송금 상태를 일괄 처리">
          <div className="manual-box">
            <div className="ops-alert">보류 항목은 환불 금액 또는 PG 승인번호 확인 후 별도로 해제해야 합니다.</div>
            <div className="manual-actions stacked">
              <button onClick={approvePending}>대기건 검수 완료</button>
              <button onClick={markTransferred}>검수건 송금 완료</button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};

export const CrowdControlPage: React.FC = () => {
  const [zones, setZones] = useState(initialZones);
  const totalCurrent = zones.reduce((sum, zone) => sum + zone.current, 0);
  const totalCapacity = zones.reduce((sum, zone) => sum + zone.capacity, 0);
  const crowdedCount = zones.filter(zone => zone.status === '혼잡' || zone.status === '통제').length;

  const easeCrowd = () => {
    setZones(prev => prev.map(zone => {
      if (zone.status === '통제') return { ...zone, current: Math.max(0, zone.current - 120), status: '혼잡', action: '분산 유도 중', updatedAt: '지금' };
      if (zone.status === '혼잡') return { ...zone, current: Math.max(0, zone.current - 90), status: '보통', action: '추가 동선 운영', updatedAt: '지금' };
      return zone;
    }));
  };

  const restrictMainStage = () => {
    setZones(prev => prev.map(zone => zone.id === 'main-stage' ? { ...zone, status: '통제', action: '입장 일시 제한', updatedAt: '지금' } : zone));
  };

  return (
    <div className="page-content">
      <Hero
        badge="CROWD CONTROL"
        title="인원 및 혼잡 관리"
        description="구역별 체류 인원과 수용률을 확인하고 혼잡 구역의 입장 제한, 동선 개방, 분산 조치를 관리합니다."
        sideTitle="전체 수용률"
        sideDescription={`${Math.round((totalCurrent / totalCapacity) * 100)}%`}
      />

      <div className="ops-kpi-grid">
        <OpsKpi label="현재 체류" value={`${totalCurrent.toLocaleString()}명`} sub="전체 구역 합산" />
        <OpsKpi label="총 수용 가능" value={`${totalCapacity.toLocaleString()}명`} sub="운영 기준" />
        <OpsKpi label="혼잡/통제" value={`${crowdedCount}구역`} sub="즉시 확인 필요" tone="warn" />
        <OpsKpi label="평균 수용률" value={`${Math.round((totalCurrent / totalCapacity) * 100)}%`} sub="RFID 게이트 기준" />
      </div>

      <div className="ops-grid">
        <Panel title="구역별 혼잡도" subtitle="수용률과 현장 대응 상태">
          <div className="gate-grid">
            {zones.map(zone => {
              const ratio = Math.round((zone.current / zone.capacity) * 100);
              return (
                <div key={zone.id} className={`gate-card ${statusClass(zone.status)}`}>
                  <div><b>{zone.name}</b><span>{zone.status}</span></div>
                  <strong>{ratio}%</strong>
                  <p>{zone.current.toLocaleString()} / {zone.capacity.toLocaleString()}명 · {zone.action}</p>
                  <p>갱신 {zone.updatedAt}</p>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="통제 액션" subtitle="현장 동선과 입장 제한 상태 조정">
          <div className="manual-box">
            <div className="ops-alert">메인 스테이지와 서브 스테이지 수용률이 85%를 넘으면 입장 제한 또는 우회 동선 안내가 필요합니다.</div>
            <div className="manual-actions stacked">
              <button onClick={easeCrowd}>혼잡 구역 분산 처리</button>
              <button onClick={restrictMainStage}>메인 스테이지 통제</button>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="현장 대응 로그" subtitle="최근 혼잡 조치와 운영 메모">
        <OpsTable headers={['시간', '구역', '상태', '조치']}>
          {zones.map(zone => (
            <tr key={`${zone.id}-log`}>
              <td>{zone.updatedAt}</td>
              <td><b>{zone.name}</b></td>
              <td><StatusPill status={zone.status} /></td>
              <td>{zone.action}</td>
            </tr>
          ))}
        </OpsTable>
      </Panel>
    </div>
  );
};

const OpsKpi: React.FC<{ label: string; value: string; sub: string; tone?: 'warn' }> = ({ label, value, sub, tone }) => (
  <div className={`ops-kpi ${tone === 'warn' ? 'warn' : ''}`}>
    <p>{label}</p>
    <b>{value}</b>
    <span>{sub}</span>
  </div>
);

const OpsTable: React.FC<{ headers: string[]; children: React.ReactNode }> = ({ headers, children }) => (
  <div className="ops-table-wrap">
    <table className="ops-table">
      <thead>
        <tr>{headers.map(header => <th key={header}>{header}</th>)}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

const StatusPill: React.FC<{ status: string }> = ({ status }) => (
  <span className={`ops-status ${statusClass(status)}`}>{status}</span>
);

const statusClass = (status: string) => {
  if (['검수 완료', '송금 완료', '여유'].includes(status)) return 'ok';
  if (['정산 대기', '보통', '혼잡'].includes(status)) return 'wait';
  if (['보류', '통제'].includes(status)) return 'danger';
  return 'neutral';
};
