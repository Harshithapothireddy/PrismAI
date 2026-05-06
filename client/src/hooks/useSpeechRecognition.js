import { useRef, useState, useCallback, useEffect } from 'react';

export function useSpeechRecognition(keywords = [], onKeywordDetected) {
  const recognitionRef = useRef(null);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const shouldListenRef = useRef(false);
  
  // Track latest keywords so callback always has current list
  const keywordsRef = useRef(keywords);
  useEffect(() => {
    keywordsRef.current = keywords.map(k => k.toLowerCase());
  }, [keywords]);

  const onKeywordDetectedRef = useRef(onKeywordDetected);
  useEffect(() => {
    onKeywordDetectedRef.current = onKeywordDetected;
  }, [onKeywordDetected]);

  const lastDetectedTimeRef = useRef(0);

  const startRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech Recognition API not supported in this browser.");
      return;
    }

    shouldListenRef.current = true;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecognizing(true);
    };

    recognition.onend = () => {
      // Auto-restart if we didn't explicitly stop! Web speech often cuts out on silence
      if (shouldListenRef.current) {
        try {
          recognition.start();
        } catch(e) {
          // Ignore restart error if already started
        }
      } else {
        setIsRecognizing(false);
      }
    };

    recognition.onresult = (event) => {
      let fullTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        fullTranscript += event.results[i][0].transcript;
      }
      const transcript = fullTranscript.toLowerCase().trim();
      
      const words = transcript.split(/\s+/);
      const match = keywordsRef.current.find(keyword => words.includes(keyword) || transcript.includes(keyword));
      
      if (match && onKeywordDetectedRef.current) {
        const now = Date.now();
        if (now - lastDetectedTimeRef.current > 2000) {
          lastDetectedTimeRef.current = now;
          onKeywordDetectedRef.current(match, transcript);
        }
      }
    };

    recognition.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === 'not-allowed' || event.error === 'audio-capture') {
        shouldListenRef.current = false;
        setIsRecognizing(false);
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch(err) {
      console.error("Failed to start SpeechRecognition", err);
    }
  }, []);

  const stopRecognition = useCallback(() => {
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecognizing(false);
  }, []);

  return { isRecognizing, startRecognition, stopRecognition };
}
