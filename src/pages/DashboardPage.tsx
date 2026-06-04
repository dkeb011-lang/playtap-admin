import React, { useEffect, useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './DashboardPage.css';

interface DashboardPageProps {
  eventTitle: string;
}

interface ZoneData {
  id: string;
  name: string;
  count: number;
  capacity: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LiveLog {
  id: number;
  type: 'entry' | 'alert' | 'payment';
  message: string;
  time: string;
  location: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ eventTitle }) => {
  const [zones, setZones] = useState<ZoneData[]>([
    { id: 'stage', name: '메인 스테이지', count: 4250, capacity: 5000, x: 20, y: 20, w: 200, h: 150 },
    { id: 'fb-a', name: 'F&B A구역', count: 840, capacity: 1000, x: 250, y: 20, w: 120, h: 100 },
    { id: 'fb-b', name: 'F&B B구역', count: 320, capacity: 1000, x: 250, y: 140, w: 120, h: 100 },
    { id: 'gate-a', name: 'GATE A (정문)', count: 150, capacity: 500, x: 20, y: 250, w: 100, h: 80 },
    { id: 'gate-b', name: 'GATE B (후문)', count: 45, capacity: 500, x: 140, y: 250, w: 100, h: 80 },
    { id: 'sub-stage', name: '서브 스테이지', count: 1800, capacity: 2000, x: 400, y: 50, w: 150, h: 120 },
  ]);

  const [logs] = useState<LiveLog[]>([
    { id: 1, type: 'entry', message: '사용자 gh*** 체크인', time: '14:20:05', location: 'GATE A' },
    { id: 2, type: 'alert', message: '비정상 이동 감지 (ID: pt92)', time: '14:19:58', location: 'GATE B' },
    { id: 3, type: 'payment', message: '₩2,000 결제 발생', time: '14:19:42', location: 'F&B A' },
  ]);

  const [hourlyData] = useState([
    { hour: '11시', in: 420, out: 50 },
    { hour: '12시', in: 850, out: 120 },
    { hour: '13시', in: 1200, out: 340 },
    { hour: '14시', in: 2100, out: 560 },
    { hour: '15시', in: 1800, out: 890 },
    { hour: '16시', in: 950, out: 1100 },
  ]);

  const [pointData] = useState({
    totalRecharge: 184200000,
    totalSpent: 124500000,
    locations: [
      { name: 'F&B A', amount: 45000000 },
      { name: 'F&B B', amount: 32000000 },
      { name: '주류 코너', amount: 28000000 },
      { name: '굿즈 존', amount: 19500000 },
    ],
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setZones(prev => prev.map(z => ({
        ...z,
        count: Math.max(0, z.count + Math.floor(Math.random() * 11) - 5),
      })));
    }, 2000);
    return () => window.clearInterval(interval);
  }, []);

  const totalCurrentIn = zones.reduce((acc, z) => acc + z.count, 0);
  const spendRate = (pointData.totalSpent / pointData.totalRecharge) * 100;

  return (
    <div className="page-content dashboard-container">
      <Hero
        badge="INTEGRATED OPERATION PLATFORM"
        title={`${eventTitle} 종합 관리`}
        description="RFID 입장, PG 연동 포인트 결제, 구역별 혼잡도를 하나의 대시보드에서 통합 관리합니다."
        sideTitle="현장 총 체류"
        sideDescription={`${totalCurrentIn.toLocaleString()}명`}
      />

      <div className="kpi-grid">
        <KPICard icon="◉" label="현재 체류 인원" value={totalCurrentIn.toLocaleString()} sub="전시각 대비 +12.4%" highlight />
        <KPICard icon="◇" label="전체 티켓 사용" value="12,480" sub="83.2% 회수율" />
        <KPICard icon="₩" label="총 충전액(PG)" value={`₩${(pointData.totalRecharge / 1000000).toFixed(1)}M`} sub="실시간 PG 연동" />
        <KPICard
          icon="₽"
          label="총 사용액(RFID)"
          value={`₩${(pointData.totalSpent / 1000000).toFixed(1)}M`}
          sub={`${spendRate.toFixed(1)}% 전환율`}
          alert={spendRate < 70}
        />
      </div>

      <div className="visual-grid">
        <Panel title="현장 실시간 혼잡도 지도" subtitle="RFID 게이트 스캔 데이터 기반">
          <div className="map-canvas">
            {zones.map(zone => {
              const ratio = zone.count / zone.capacity;
              const color = ratio > 0.85 ? 'rgba(239, 68, 68, 0.8)' : (ratio > 0.6 ? 'rgba(245, 158, 11, 0.8)' : 'rgba(16, 185, 129, 0.6)');
              return (
                <div
                  key={zone.id}
                  className={`map-zone ${ratio > 0.85 ? 'pulse' : ''}`}
                  style={{ left: zone.x, top: zone.y, width: zone.w, height: zone.h, backgroundColor: color }}
                >
                  <span className="zone-label">{zone.name}</span>
                  <span className="zone-count">{zone.count.toLocaleString()}</span>
                  <span style={{ fontSize: '10px', fontWeight: 900, background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px', marginTop: '4px' }}>
                    {Math.round(ratio * 100)}%
                  </span>
                </div>
              );
            })}
            <div className="heatmap-legend">
              <div className="legend-item"><span className="dot-indicator" style={{ background: '#10b981' }}></span>여유</div>
              <div className="legend-item"><span className="dot-indicator" style={{ background: '#f59e0b' }}></span>보통</div>
              <div className="legend-item"><span className="dot-indicator" style={{ background: '#ef4444' }}></span>혼잡</div>
            </div>
          </div>
        </Panel>

        <Panel title="실시간 활동 피드" subtitle="최근 15개 활동 로그">
          <div className="activity-feed">
            {logs.map(log => (
              <div key={log.id} className="feed-item">
                <div className="feed-icon" style={{
                  background: log.type === 'alert' ? '#fee2e2' : (log.type === 'payment' ? '#f0fdf4' : '#f1f5f9'),
                  color: log.type === 'alert' ? '#ef4444' : (log.type === 'payment' ? '#10b981' : '#64748b'),
                }}>{log.type === 'alert' ? '!' : (log.type === 'payment' ? '₩' : '✓')}</div>
                <div className="feed-content">
                  <h4>{log.message}</h4>
                  <p>{log.location} · {log.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid-2">
        <Panel title="시간대별 입장·퇴장 현황" subtitle="시간당 유입/유출 추이 분석">
          <div className="chart-container">
            {hourlyData.map((d) => (
              <div key={d.hour} className="chart-bar-group">
                <div className="bar-pair">
                  <div className="chart-bar in" style={{ height: `${(d.in / 2500) * 160}px` }} data-value={d.in}></div>
                  <div className="chart-bar out" style={{ height: `${(d.out / 2500) * 160}px` }} data-value={d.out}></div>
                </div>
                <span className="chart-label">{d.hour}</span>
              </div>
            ))}
          </div>
          <div className="legend-simple" style={{ marginTop: '20px' }}>
            <span style={{ color: 'var(--dark)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: 'var(--dark)', borderRadius: '3px' }}></span> 입장
            </span>
            <span style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: '#cbd5e1', borderRadius: '3px' }}></span> 퇴장
            </span>
          </div>
        </Panel>

        <Panel title="포인트 결제 시스템 현황" subtitle="PG 충전액 대비 RFID 사용액">
          <div style={{ padding: '10px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 800 }}>
              <span>포인트 전환율</span>
              <span>{spendRate.toFixed(1)}%</span>
            </div>
            <div className="point-status-bar">
              <div className="point-fill-used" style={{ width: `${spendRate}%` }}></div>
              <div className="point-fill-remain" style={{ width: `${100 - spendRate}%` }}></div>
            </div>
            <div className="legend-simple">
              <span style={{ color: 'var(--orange)' }}>사용 완료</span>
              <span style={{ color: 'var(--green)' }}>미사용 잔액</span>
            </div>
          </div>
          <div className="stats-grid-compact" style={{ marginTop: '20px' }}>
            {pointData.locations.map(loc => (
              <div key={loc.name} className="summary" style={{ padding: '12px' }}>
                <p style={{ fontSize: '12px' }}>{loc.name}</p>
                <b style={{ fontSize: '16px' }}>₩{(loc.amount / 1000000).toFixed(1)}M</b>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};

const KPICard: React.FC<{
  icon: string;
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
  alert?: boolean;
}> = ({ icon, label, value, sub, highlight, alert }) => (
  <div className={`kpi-card ${highlight ? 'highlight' : ''} ${alert ? 'alert' : ''}`}>
    <div className="kpi-icon">{icon}</div>
    <div>
      <p>{label}</p>
      <b>{value}</b>
    </div>
    <small>{sub}</small>
  </div>
);
