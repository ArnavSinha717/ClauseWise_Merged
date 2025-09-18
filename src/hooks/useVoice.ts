import { useState, useEffect, useCallback } from 'react';
import { VoiceState } from '../types';

export const useVoice = () => {
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isRecording: false,
    isSupported: false,
    transcript: ''
  });

  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setVoiceState(prev => ({
          ...prev,
          transcript: finalTranscript || interimTranscript
        }));
      };

      recognitionInstance.onstart = () => {
        setVoiceState(prev => ({ ...prev, isRecording: true, error: undefined }));
      };

      recognitionInstance.onend = () => {
        setVoiceState(prev => ({ ...prev, isRecording: false }));
      };

      recognitionInstance.onerror = (event) => {
        setVoiceState(prev => ({
          ...prev,
          isRecording: false,
          error: `Speech recognition error: ${event.error}`
        }));
      };

      setRecognition(recognitionInstance);
      setVoiceState(prev => ({ ...prev, isSupported: true }));
    } else {
      setVoiceState(prev => ({
        ...prev,
        isSupported: false,
        error: 'Speech recognition not supported in this browser'
      }));
    }
  }, []);

  const startRecording = useCallback(() => {
    if (recognition && !voiceState.isRecording) {
      setVoiceState(prev => ({ ...prev, transcript: '' }));
      recognition.start();
    }
  }, [recognition, voiceState.isRecording]);

  const stopRecording = useCallback(() => {
    if (recognition && voiceState.isRecording) {
      recognition.stop();
    }
  }, [recognition, voiceState.isRecording]);

  const clearTranscript = useCallback(() => {
    setVoiceState(prev => ({ ...prev, transcript: '' }));
  }, []);

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(voice => voice.lang.startsWith('en'));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return {
    voiceState,
    startRecording,
    stopRecording,
    clearTranscript,
    speak,
    stopSpeaking
  };
};

// Extend window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}