import React from 'react';
import { BellRing } from 'lucide-react';

export function AlertBanner({ active, keyword }) {
  if (!active) return null;

  return (
    <div
      className="glass-panel alert-active"
      style={{
        position: 'fixed',
        bottom: '30px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 50,
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        animation: 'pulseGlow 1.5s infinite, slideDown 0.3s ease-out'
      }}
    >
      <div style={{
        backgroundColor: 'var(--alert-color)',
        borderRadius: '50%',
        padding: '10px',
        display: 'flex'
      }}>
        <BellRing size={24} color="white" />
      </div>
      <div>
        <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem' }}>Keyword Detected!</h3>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)' }}>
          System heard: <strong style={{ color: '#fff' }}>"{keyword}"</strong>
        </p>
      </div>
    </div>
  );
}
