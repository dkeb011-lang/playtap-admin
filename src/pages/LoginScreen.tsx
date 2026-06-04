import React from 'react';
import './LoginScreen.css';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  return (
    <section className="login-screen">
      <div className="login-wrap">
        <div>
          <div className="eyebrow"><span className="dot"></span>PLAYTAP ADMIN SYSTEM</div>
          <h1 className="login-title">
            축제 운영을<br />
            <span className="gradient-text">실시간으로 통제하는</span><br />
            관리자 페이지
          </h1>
          <p className="login-desc">
            입장, 티켓, RFID 결제, 포인트, 현장 이슈와 공지까지 하나의 대시보드에서 관리하는 PLAYTAP 운영 콘솔입니다.
          </p>
        </div>
        <div className="login-card">
          <div className="login-card-inner">
            <div className="login-head">
              <div><div className="brand">PAN × PLAYTAP</div><h2>관리자 로그인</h2></div>
              <div className="lock">🔒</div>
            </div>
            <label className="input-group">
              <span className="label">관리자 ID</span>
              <input className="input" defaultValue="gh203i4k3" />
            </label>
            <label className="input-group">
              <span className="label">비밀번호</span>
              <input className="input" type="password" defaultValue="playtapadmin" />
            </label>
            <button className="primary-btn" onClick={onLogin}>관리자 페이지 접속</button>
            <div className="info-box">
              행사별 권한을 기준으로 대시보드, 입장관리, 티켓관리, 결제현황에 접근합니다.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
