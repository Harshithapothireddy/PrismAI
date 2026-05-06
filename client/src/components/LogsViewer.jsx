import React from 'react';
import { Clock } from 'lucide-react';

export function LogsViewer({ logs, clearLogs }) {
  return (
    <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          Detection Logs
        </h2>
        {logs.length > 0 && (
          <button 
            className="btn-secondary" 
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            onClick={clearLogs}
          >
            Clear All
          </button>
        )}
      </div>

      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '10px',
        paddingRight: '10px'
      }}>
        {logs.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            color: 'var(--text-secondary)',
            padding: '2rem 0',
            fontStyle: 'italic'
          }}>
            No detections recorded yet.
          </div>
        ) : (
          logs.slice().reverse().map((log) => (
            <div 
              key={log.id} 
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderLeft: '4px solid var(--alert-color)',
                padding: '16px',
                borderRadius: '0 12px 12px 0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'background 0.2s ease',
              }}
            >
              <div>
                <strong style={{ color: '#fff', fontSize: '1.1rem' }}>{log.keyword}</strong>
                <div className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                  Transcript: "{log.transcript}"
                </div>
              </div>
              <div 
                className="text-secondary" 
                style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}
              >
                <Clock size={14} />
                {new Date(log.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
