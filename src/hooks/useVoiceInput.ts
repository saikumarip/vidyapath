import { useCallback, useEffect, useRef, useState } from 'react';
import type { WorkerLanguage } from '../types/rpl';

const SPEECH_LOCALES: Record<WorkerLanguage, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useVoiceInput(language: WorkerLanguage, onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    const win = window as any;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRec));
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
    setInterimText('');
  }, []);

  const start = useCallback(() => {
    setVoiceError(null);
    const win = window as any;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Voice typing is not supported in this browser. Please use Chrome/Edge or type below.');
      return;
    }

    try {
      const recognition: SpeechRecognitionInstance = new SpeechRec();
      recognition.lang = SPEECH_LOCALES[language] || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalText = '';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalText += result[0].transcript + ' ';
          } else {
            interim += result[0].transcript;
          }
        }
        setInterimText(interim);
        if (finalText.trim()) {
          onTranscriptRef.current(finalText.trim());
          finalText = '';
        }
      };

      recognition.onerror = (event: any) => {
        if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
          setVoiceError('Please allow microphone access in your browser to use voice input.');
        } else if (event?.error === 'no-speech') {
          setVoiceError('No voice heard. Tap the microphone and speak clearly.');
        } else {
          setVoiceError('Voice capture stopped. You can try again or type your answer.');
        }
        setIsListening(false);
        setInterimText('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setVoiceError('Could not start microphone. Please try again.');
      setIsListening(false);
    }
  }, [language]);

  const toggle = useCallback(() => {
    if (isListening) stop();
    else start();
  }, [isListening, start, stop]);

  return { isListening, interimText, voiceError, isSupported, start, stop, toggle, clearError: () => setVoiceError(null) };
}

export function speakAloud(text: string, language: WorkerLanguage) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALES[language] || 'en-IN';
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech errors
  }
}
