import React, { useState } from 'react';
import { INITIAL_VEHICLES } from '../data/mockData';
import { Vehicle } from '../types';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './VehiclePage.css';

interface VehiclePageProps {
  eventTitle: string;
}

export const VehiclePage: React.FC<VehiclePageProps> = ({ eventTitle }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [mode, setMode] = useState<'search' | 'register'>('search');
  const [query, setQuery] = useState('');
  const [newNumber, setNewNumber] = useState('');

  const normalize = (val: string) => val.replace(/\s/g, '').toLowerCase();

  const filteredVehicles = query
    ? vehicles.filter(v => normalize(v.number).includes(normalize(query)))
    : vehicles;

  const handleRegister = () => {
    if (!newNumber.trim()) {
      alert('차량번호를 입력해 주세요.');
      return;
    }
    setVehicles([{ number: newNumber.trim(), status: '등록 완료' }, ...vehicles]);
    setNewNumber('');
    setMode('search');
  };

  return (
    <div className="page-content">
      <Hero
        badge="VEHICLE ACCESS"
        title="차량등록"
        description="현장에서 차량번호를 빠르게 검색하고 등록할 수 있도록 구성했습니다."
        sideTitle={eventTitle}
        sideDescription={`등록 차량 ${vehicles.length}대`}
      />

      <Panel
        title="차량 관리"
        subtitle="차량번호를 검색하거나 신규 차량을 등록합니다."
        action={
          <div className="vehicle-tabs">
            <button
              className={`tab-btn ${mode === 'search' ? 'active' : ''}`}
              onClick={() => setMode('search')}
            >
              차량번호 검색
            </button>
            <button
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => setMode('register')}
            >
              차량 등록
            </button>
          </div>
        }
      >
        {mode === 'search' ? (
          <div className="vehicle-search-view">
            <div className="vehicle-search-box">
              <p>차량번호 검색</p>
              <div className="search-row">
                <input
                  placeholder="차량번호 입력 예: 12가 3456"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button>검색</button>
              </div>
            </div>
            <div className="vehicle-list">
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((car) => (
                  <div key={`${car.number}-${car.status}`} className="vehicle-card">
                    <div><h3>{car.number}</h3></div>
                    <span className={`status ${car.status === '입차 대기' ? 'wait' : 'ok'}`}>
                      {car.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="notice" style={{ textAlign: 'center', color: '#64748b', background: '#f8fafc' }}>
                  검색 결과가 없습니다.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="vehicle-register-view">
            <div className="grid-2" style={{ margin: 0 }}>
              <div>
                <label className="input-group">
                  <span className="label">차량번호</span>
                  <input
                    className="input"
                    placeholder="예: 12가 3456"
                    value={newNumber}
                    onChange={(e) => setNewNumber(e.target.value)}
                  />
                </label>
              </div>
              <div>
                <div className="notice">
                  <b>차량번호 등록</b><br />
                  현장에서는 차량번호만 입력해서 빠르게 등록합니다.
                </div>
                <button className="primary-btn" onClick={handleRegister}>차량 등록</button>
              </div>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
};
