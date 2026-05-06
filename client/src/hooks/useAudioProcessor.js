import { useRef, useState, useCallback } from 'react';

export function useAudioProcessor() {
  const [isListening, setIsListening] = useState(false);
  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const filterNodeRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const analyserNodeRef = useRef(null);

  const startAudio = useCallback(async () => {
    if (isListening) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        }
      });
      streamRef.current = stream;

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceNodeRef.current = source;

      // Highpass filter to remove low rumble noise
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 150; 
      filterNodeRef.current = filter;

      // Base volume control (MUTED by default so outside voices are not heard)
      const gainNode = audioCtx.createGain();
      gainNode.gain.value = 0.0; // Completely Muted!
      gainNodeRef.current = gainNode;

      // Add visualizer
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserNodeRef.current = analyser;

      const delayNode = audioCtx.createDelay(5.0);
      delayNode.delayTime.value = 1.8; // increased to safely cover network latency variations

      // Route: Microphone -> Filter -> Analyser (real-time visualizer)
      source.connect(filter);
      filter.connect(analyser); 
      
      // Route: Microphone -> Filter -> Delay -> Gain -> Output (muted by default)
      filter.connect(delayNode);
      delayNode.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      setIsListening(true);
      return analyser;
    } catch (error) {
      console.error("Microphone access denied or error:", error);
      throw error;
    }
  }, [isListening]);

  const stopAudio = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setIsListening(false);
  }, []);

  const boostGain = useCallback((durationMs = 1000) => {
    if (gainNodeRef.current && audioContextRef.current) {
      const now = audioContextRef.current.currentTime;
      // Extremely sharp 50ms ramp to snap the audio gate open and closed
      gainNodeRef.current.gain.cancelScheduledValues(now);
      gainNodeRef.current.gain.setValueAtTime(gainNodeRef.current.gain.value, now);
      gainNodeRef.current.gain.linearRampToValueAtTime(1.5, now + 0.05);
      
      gainNodeRef.current.gain.setValueAtTime(1.5, now + (durationMs / 1000) - 0.05);
      gainNodeRef.current.gain.linearRampToValueAtTime(0.0, now + (durationMs / 1000));
    }
  }, []);

  return {
    isListening,
    startAudio,
    stopAudio,
    boostGain,
    analyserNode: analyserNodeRef.current
  };
}
