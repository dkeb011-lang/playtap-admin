import React from 'react';
import './Panel.css';

interface PanelProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({ title, subtitle, children, action }) => {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>{title}</h3>
          <p className="sub">{subtitle}</p>
        </div>
        {action && <div className="panel-action">{action}</div>}
      </div>
      <div className="panel-body">
        {children}
      </div>
    </section>
  );
};
