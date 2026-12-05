import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export interface SpeechSession {
  stop: () => void;
  abort: () => void;
}

export interface SpeechCallbacks {
  lang?: string;
  onInterim?: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onUnavailable: (reason: 'unsupported' | 'denied' | 'no-speech' | 'error') => void;
  onEnd?: () => void;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

/**
 * Start a single-utterance Web Speech API recognition session.
 * Falls back cleanly via onUnavailable if unsupported or microphone permission is denied.
 */
export function startSpeechCapture(callbacks: SpeechCallbacks): SpeechSession | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onUnavailable('unsupported');
    return null;
  }

  let settled = false;
  let latestTranscript = '';
  const recognition = new Ctor();
  recognition.lang = callbacks.lang ?? 'en-US';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    let interim = '';
    let finalText = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalText += text;
      } else {
        interim += text;
      }
    }

    const combined = (finalText || interim).trim();
    if (combined) {
      latestTranscript = combined;
      callbacks.onInterim?.(combined);
    }

    if (finalText.trim() && !settled) {
      settled = true;
      callbacks.onFinal(finalText.trim());
    }
  };

  recognition.onerror = (event) => {
    if (settled) return;
    settled = true;
    const code = event.error ?? 'error';
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      callbacks.onUnavailable('denied');
    } else if (code === 'no-speech') {
      callbacks.onUnavailable('no-speech');
    } else {
      callbacks.onUnavailable('error');
    }
  };

  recognition.onend = () => {
    if (!settled && latestTranscript) {
      settled = true;
      callbacks.onFinal(latestTranscript);
    } else if (!settled) {
      settled = true;
      callbacks.onUnavailable('no-speech');
    }
    callbacks.onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onUnavailable('error');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if recognition already ended.
      }
    },
    abort: () => {
      settled = true;
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors on cleanup.
      }
    },
  };
}

/** Speak text aloud using Web Speech Synthesis on web or expo-speech on native. */
export function speakOut(text: string, lang: 'urdu' | 'english' = 'urdu'): void {
  const clean = text.trim();
  if (!clean) return;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = lang === 'english' ? 'en-US' : 'ur-PK';
      utterance.rate = 0.96;
      window.speechSynthesis.speak(utterance);
      return;
    } catch {
      // Fall through to expo-speech if speechSynthesis fails.
    }
  }

  try {
    Speech.stop();
    Speech.speak(clean, { language: lang === 'english' ? 'en-US' : 'ur-PK', rate: 0.95 });
  } catch {
    // Ignore speech playback failures in headless environments.
  }
}

/** Stop any active TTS playback. */
export function stopSpeaking(): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors.
    }
  }
  try {
    Speech.stop();
  } catch {
    // Ignore native speech stop errors.
  }
}
