import React, { useState, useCallback, useRef } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useAudioProcessor } from './hooks/useAudioProcessor';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { KeywordManager } from './components/KeywordManager';
import { ControlPanel } from './components/ControlPanel';
import { AudioVisualizer } from './components/AudioVisualizer';
import { AlertBanner } from './components/AlertBanner';
import { LogsViewer } from './components/LogsViewer';
import { MusicPlayer } from './components/MusicPlayer';

function App() {
  const [keywords, setKeywords] = useLocalStorage('aura-keywords', ['help', 'stop', 'emergency', 'hey aura']);
  const [logs, setLogs] = useLocalStorage('aura-logs', []);
  const [alertState, setAlertState] = useState({ active: false, keyword: null });
  const [micError, setMicError] = useState(null);
  
  const musicPlayerRef = useRef(null);
  const wasMusicPlayingRef = useRef(false);

  const { isListening: isAudioRunning, startAudio, stopAudio, analyserNode, boostGain } = useAudioProcessor();
  
  const handleKeywordDetected = useCallback((keyword, transcript) => {
    const newLog = {
      id: Date.now().toString(),
      keyword,
      transcript,
      timestamp: Date.now()
    };
    setLogs(prev => [...prev, newLog]);
    
    setAlertState({ active: true, keyword });
    setTimeout(() => {
      setAlertState(prev => {
        // Only clear if the current alert is the same one 
        if (prev.keyword === keyword) return { active: false, keyword: null };
        return prev;
      });
    }, 4000);

    if (musicPlayerRef.current && musicPlayerRef.current.isPlaying()) {
      wasMusicPlayingRef.current = true;
      musicPlayerRef.current.pause();
    } else {
      wasMusicPlayingRef.current = false;
    }

    boostGain(1800); // 1.8s window: necessary duration to ensure the word is reliably caught
    
    setTimeout(() => {
      if (wasMusicPlayingRef.current && musicPlayerRef.current) {
        musicPlayerRef.current.play();
      }
    }, 1800);
    
  }, [setLogs, boostGain]);

  const { isRecognizing, startRecognition, stopRecognition } = useSpeechRecognition(keywords, handleKeywordDetected);

  const isSystemRunning = isAudioRunning || isRecognizing;

  const handleStart = async () => {
    setMicError(null);
    try {
      await startAudio();
      startRecognition();
    } catch(err) {
      setMicError("Critical: No microphone was detected. Please plug in a microphone device and allow browser permissions.");
    }
  };

  const handleStop = () => {
    stopAudio();
    stopRecognition();
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="app-container">
      <AlertBanner active={alertState.active} keyword={alertState.keyword} />

      <header className="header">
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          PrismAI
        </h1>
      </header>

      <div className="main-grid">
        <div className="column">
          <ControlPanel 
            isListening={isSystemRunning} 
            onStart={handleStart} 
            onStop={handleStop}
            error={micError}
          />
          <MusicPlayer ref={musicPlayerRef} />
          <KeywordManager keywords={keywords} setKeywords={setKeywords} />
          <AudioVisualizer analyserNode={analyserNode} isRunning={isAudioRunning} />
        </div>

        <div className="column" style={{ height: '70vh' }}>
          <LogsViewer logs={logs} clearLogs={handleClearLogs} />
        </div>
      </div>
    </div>
  );
}

export default App;
