
'use client';
import { useState, useRef, useEffect, useCallback } from 'react';

interface SpeechRecognitionOptions {
    onStop?: (text: string) => void;
}

// A global variable to hold the final transcript.
// This is a workaround to deal with stale state in the onend callback.
let finalTranscript = '';

export function useSpeechRecognition({ onStop }: SpeechRecognitionOptions = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [text, setText] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        finalTranscript = ''; // Reset final transcript on new results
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
        if (onStop) {
          onStop(finalTranscript); // Use the final transcript captured
        }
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
  // The onStop dependency is important to recreate the effect if the callback changes.
  }, [onStop]);

  const startRecording = () => {
    if (recognitionRef.current && !isRecording) {
      setText('');
      finalTranscript = '';
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      // onStop is now called in the onend handler
    }
  };

  return { isRecording, startRecording, stopRecording, text };
}
