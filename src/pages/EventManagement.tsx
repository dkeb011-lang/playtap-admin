import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './EventManagement.css';

export const BasicInfoPage: React.FC = () => {
  const [eventInfo, setEventInfo] = useState({
    title: '서강대학교 대동제',
    period: '2026.05.13 ~ 2026.05.15',
    venue: '서강대학교 캠퍼스 전역',
    themeColor: '#f97316',
    startTime: '10:00',
    endTime: '22:00',
    description: '청춘의 열기가 가득한 서강대학교 대동제 공식 플랫폼입니다.',
  });

  return (
    <div className="page-content">
      <Hero
        badge="EVENT CONFIGURATION"
        title="행사 기본정보 수정"
        description="애플리케이션과 관리자 화면 전체에 적용되는 행사의 핵심 정보를 관리합니다."
      />

      <div className="management-grid">
        <Panel title="공식 정보 설정" subtitle="앱 메인 및 티켓 화면에 표시되는 정보">
          <div className="info-form">
            <div className="input-field">
              <label>행사명</label>
              <input value={eventInfo.title} onChange={e => setEventInfo({ ...eventInfo, title: e.target.value })} />
            </div>
            <div className="input-field">
              <label>개최 기간</label>
              <input value={eventInfo.period} onChange={e => setEventInfo({ ...eventInfo, period: e.target.value })} />
            </div>
            <div className="input-field">
              <label>개최 장소</label>
              <input value={eventInfo.venue} onChange={e => setEventInfo({ ...eventInfo, venue: e.target.value })} />
            </div>
            <div className="input-field">
              <label>행사 소개</label>
              <textarea value={eventInfo.description} onChange={e => setEventInfo({ ...eventInfo, description: e.target.value })} />
            </div>
            <button className="primary-btn">설정 저장하기</button>
          </div>
        </Panel>

        <div className="side-panels">
          <Panel title="브랜드 및 운영시간" subtitle="앱 테마와 시스템 시간을 제어">
            <div className="info-form">
              <div className="input-field">
                <label>메인 테마 컬러</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input type="color" value={eventInfo.themeColor} onChange={e => setEventInfo({ ...eventInfo, themeColor: e.target.value })} style={{ width: '50px', height: '50px', padding: '0', border: 'none' }} />
                  <span style={{ fontWeight: 800 }}>{eventInfo.themeColor}</span>
                </div>
              </div>
              <div className="grid-2" style={{ margin: 0 }}>
                <div className="input-field">
                  <label>운영 시작</label>
                  <input type="time" value={eventInfo.startTime} onChange={e => setEventInfo({ ...eventInfo, startTime: e.target.value })} />
                </div>
                <div className="input-field">
                  <label>운영 종료</label>
                  <input type="time" value={eventInfo.endTime} onChange={e => setEventInfo({ ...eventInfo, endTime: e.target.value })} />
                </div>
              </div>
              <div className="notice" style={{ marginTop: '10px' }}>
                운영 종료 시간을 수정하면 게이트 입장 제한 시스템에 즉시 반영됩니다.
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
};

export const SchedulePage: React.FC = () => {
  const [schedules] = useState([
    { id: 1, day: 'DAY 1', time: '14:00', artist: '밴드 A', stage: '메인 스테이지', status: '진행중' },
    { id: 2, day: 'DAY 1', time: '16:00', artist: '가수 B', stage: '서브 스테이지', status: '확정' },
    { id: 3, day: 'DAY 2', time: '19:00', artist: '헤드라이너 C', stage: '메인 스테이지', status: '확정' },
  ]);

  return (
    <div className="page-content">
      <Hero
        badge="TIMETABLE CONTROL"
        title="일정 관리"
        description="공연 및 이벤트 일정을 관리합니다. 시간 변경 사항은 사용자에게 알림으로 보낼 수 있습니다."
      />
      <Panel title="타임테이블 리스트" subtitle="실시간 일정 수정 및 상태 관리" action={<button className="primary-btn-sm">+ 일정 추가</button>}>
        <div className="mgmt-table-wrapper">
          <table className="mgmt-table">
            <thead>
              <tr>
                <th>날짜</th>
                <th>시간</th>
                <th>출연진/내용</th>
                <th>장소</th>
                <th>상태</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map(s => (
                <tr key={s.id}>
                  <td><b>{s.day}</b></td>
                  <td>{s.time}</td>
                  <td><div style={{ fontWeight: 800 }}>{s.artist}</div></td>
                  <td>{s.stage}</td>
                  <td><span className={`status-pill-sm ${s.status === '진행중' ? 'status-sent' : 'status-pending'}`}>{s.status}</span></td>
                  <td>
                    <button className="icon-btn-sm">수정</button>
                    <button className="icon-btn-sm">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};

export const VenuePage: React.FC = () => {
  const [venues] = useState([
    { id: 1, name: '메인 스테이지', capacity: 5000, rfid: 'Gate 1, 2, 3', sensor: 'Active' },
    { id: 2, name: 'F&B A구역', capacity: 1000, rfid: 'Pos 1~10', sensor: 'Active' },
    { id: 3, name: 'VIP 라운지', capacity: 300, rfid: 'VIP Gate', sensor: 'Warning' },
  ]);

  return (
    <div className="page-content">
      <Hero
        badge="INFRASTRUCTURE"
        title="장소 및 시설 관리"
        description="행사장 구역을 정의하고 RFID 장비, 사용 인원, 센서 상태를 설정합니다."
      />
      <div className="management-grid" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        <Panel title="구역 설정 및 인프라 매핑" subtitle="RFID 리더기 및 센서 연동 상태">
          <div className="mgmt-table-wrapper">
            <table className="mgmt-table">
              <thead>
                <tr>
                  <th>구역명</th>
                  <th>수용 인원</th>
                  <th>연동 RFID</th>
                  <th>장비 상태</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {venues.map(v => (
                  <tr key={v.id}>
                    <td><b>{v.name}</b></td>
                    <td>{v.capacity.toLocaleString()}명</td>
                    <td>{v.rfid}</td>
                    <td>
                      <span className={`dot ${v.sensor === 'Active' ? 'green' : 'orange'}`}></span>
                      {v.sensor}
                    </td>
                    <td><button className="icon-btn-sm">설정</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="구역별 입장 권한" subtitle="티켓 등급별 출입 통제">
          <div className="permission-list">
            <div className="perm-item">
              <div><b>VIP 라운지</b><p>VIP 티켓 전용</p></div>
              <input type="checkbox" checked readOnly />
            </div>
            <div className="perm-item">
              <div><b>메인 스테이지</b><p>모든 등급 입장 가능</p></div>
              <input type="checkbox" checked readOnly />
            </div>
            <div className="perm-item">
              <div><b>백스테이지</b><p>스태프 권한 전용</p></div>
              <input type="checkbox" checked readOnly />
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};

export const BannerPage: React.FC = () => {
  const [banners] = useState([
    { id: 1, title: 'KB국민카드 이벤트', pos: '메인 상단', stats: '124,000 / 8,240', status: '노출중' },
    { id: 2, title: 'F&B 할인 안내', pos: '팝업', stats: '45,200 / 3,100', status: '노출중' },
    { id: 3, title: '공식 굿즈 출시', pos: '리스트 중간', stats: '0 / 0', status: '대기중' },
  ]);

  return (
    <div className="page-content">
      <Hero
        badge="PROMOTION & AD"
        title="배너 및 광고 관리"
        description="애플리케이션 내 배너 구좌를 관리하고 광고 성과를 모니터링합니다."
      />
      <Panel title="활성 배너 목록" subtitle="스폰서 광고 및 내부 공지 배너" action={<button className="primary-btn-sm">+ 배너 등록</button>}>
        <div className="mgmt-table-wrapper">
          <table className="mgmt-table">
            <thead>
              <tr>
                <th>배너명</th>
                <th>노출 위치</th>
                <th>노출 / 클릭</th>
                <th>상태</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {banners.map(b => (
                <tr key={b.id}>
                  <td><b>{b.title}</b></td>
                  <td>{b.pos}</td>
                  <td>{b.stats}</td>
                  <td><span className={`status-pill-sm ${b.status === '노출중' ? 'status-sent' : 'status-pending'}`}>{b.status}</span></td>
                  <td>
                    <button className="icon-btn-sm">보기</button>
                    <button className="icon-btn-sm">수정</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};
