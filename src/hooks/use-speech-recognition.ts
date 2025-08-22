
'use client';
import { useState, useRef, useEffect, useCallback } from 'react';

interface SpeechRecognitionOptions {
    onStop?: (text: string) => void;
}

export function useSpeechRecognition({ onStop }: SpeechRecognitionOptions = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [text, setText] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const handleStop = useCallback(() => {
    if (onStop) {
      onStop(text);
    }
  }, [onStop, text]);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setText(finalTranscript + interimTranscript);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
      
      recognition.onerror = (event) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
      }

      recognitionRef.current = recognition;
    } else {
        console.warn("Speech recognition not supported in this browser.");
    }

    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!isRecording && text) {
        handleStop();
    }
  }, [isRecording, text, handleStop]);

  const startRecording = () => {
    if (recognitionRef.current && !isRecording) {
      setText('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  return { isRecording, startRecording, stopRecording, text };
}
