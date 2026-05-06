import React, { useRef, useState } from 'react';
import { Play, Pause, Upload, Volume2, Music } from 'lucide-react';

export const MusicPlayer = React.forwardRef((props, ref) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSrc, setAudioSrc] = useState(null);
  const [volume, setVolume] = useState(0.3);
  const internalAudioRef = useRef(null);

  // Expose play/pause methods to the parent App.jsx via useImperativeHandle
  React.useImperativeHandle(ref, () => ({
    pause: () => {
      if (internalAudioRef.current && isPlaying) {
        internalAudioRef.current.pause();
        setIsPlaying(false);
      }
    },
    play: () => {
      if (internalAudioRef.current && audioSrc) {
        internalAudioRef.current.play();
        setIsPlaying(true);
      }
    },
    isPlaying: () => isPlaying
  }));

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioSrc(url);
      if (internalAudioRef.current) {
        internalAudioRef.current.load();
        internalAudioRef.current.volume = volume;
      }
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (!audioSrc) return;
    if (isPlaying) {
      internalAudioRef.current.pause();
      setIsPlaying(false);
    } else {
      internalAudioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (internalAudioRef.current) {
      internalAudioRef.current.volume = val;
    }
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
          <Music size={20} className="text-secondary" />
          Ambient Player
        </h2>
        
        <label className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem', cursor: 'pointer', borderRadius: '8px', display: 'flex', gap: '6px', alignItems: 'center' }}>
          <Upload size={16} /> Load MP3
          <input type="file" accept="audio/*" onChange={handleFileUpload} style={{ display: 'none' }} />
        </label>
      </div>

      {audioSrc && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '10px' }}>
          <button onClick={togglePlay} className="btn-primary" style={{ padding: '12px', borderRadius: '50%', flexShrink: 0 }}>
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />}
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
            <Volume2 size={18} className="text-secondary" />
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume} 
              onChange={handleVolumeChange} 
              style={{ flex: 1, height: '4px', cursor: 'pointer' }} 
            />
          </div>
          
          <audio 
            ref={internalAudioRef} 
            src={audioSrc} 
            onEnded={() => setIsPlaying(false)} 
            style={{ display: 'none' }} 
          />
        </div>
      )}
      
      {!audioSrc && (
        <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          No song loaded. Upload an MP3 to play background music.
        </div>
      )}
    </div>
  );
});
