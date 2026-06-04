import React from 'react';
import { Event } from '../types';
import './EventSelection.css';

interface EventSelectionProps {
  events: Event[];
  onSelect: (event: Event) => void;
}

export const EventSelection: React.FC<EventSelectionProps> = ({ events, onSelect }) => {
  return (
    <section className="event-screen">
      <div className="event-wrap">
        <header className="event-header">
          <div><p>PLAYTAP ADMIN</p><h1>행사를 선택해 주세요</h1></div>
          <div className="admin-pill">ID : gh203i4k3</div>
        </header>
        <div className="event-grid">
          {events.map(event => (
            <button key={event.id} className="event-card" onClick={() => onSelect(event)}>
              <div className="event-icon">◷</div>
              <h2>{event.title}</h2>
              <p>{event.date}</p>
              <p>{event.place}</p>
              <div className="progress-row">
                <span className="status-pill">{event.status}</span>
                <span className="progress-label">운영 세팅 {event.progress}%</span>
              </div>
              <div className="progress">
                <span style={{ width: `${event.progress}%` }}></span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
