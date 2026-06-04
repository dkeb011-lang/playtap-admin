import React from 'react';
import './Hero.css';

interface HeroProps {
  badge: string;
  title: string;
  description: string;
  sideTitle?: string;
  sideDescription?: string;
}

export const Hero: React.FC<HeroProps> = ({
  badge,
  title,
  description,
  sideTitle = '현재 행사',
  sideDescription = '운영 정보를 관리합니다.',
}) => {
  return (
    <section className="hero">
      <div className="hero-grid">
        <div>
          <div className="eyebrow"><span className="dot"></span>{badge}</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="hero-side">
          <p>현재 행사</p>
          <h3>{sideTitle}</h3>
          <p>{sideDescription}</p>
        </div>
      </div>
    </section>
  );
};
