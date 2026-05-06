import React from 'react';
import { Play, Square, Activity, Ear } from 'lucide-react';

export function ControlPanel({ isListening, onStart, onStop, error }) {
  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {error && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--alert-color)',
          padding: '12px 16px',
          borderRadius: '12px',
          color: 'var(--alert-color)',
          fontSize: '0.9rem',
          fontWeight: 500,
          animation: 'slideUp 0.3s ease-out'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={24} className={isListening ? "text-success" : "text-secondary"} />
          System Status
        </h2>
        <span 
          style={{ 
            fontWeight: 600, 
            padding: '4px 12px', 
            borderRadius: '20px',
            backgroundColor: isListening ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255,255,255,0.05)',
            color: isListening ? 'var(--success-color)' : 'var(--text-secondary)'
          }}
        >
          {isListening ? 'Listening' : 'Idle'}
        </span>
      </div>

      <p className="text-secondary" style={{ fontSize: '0.95rem' }}>
        Click start to begin capturing audio. Background noise will be suppressed initially. 
        When a registered keyword is detected, the audio gain will automatically boost.
      </p>

      <div style={{ display: 'flex', gap: '1rem' }}>
        {!isListening ? (
          <button className="btn-success" style={{ flex: 1 }} onClick={onStart}>
            <Play size={20} /> Start Processing
          </button>
        ) : (
          <button className="btn-alert" style={{ flex: 1 }} onClick={onStop}>
            <Square size={20} /> Stop
          </button>
        )}
      </div>
    </div>
  );
}
