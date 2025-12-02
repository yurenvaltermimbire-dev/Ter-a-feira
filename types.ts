
export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: number;
  media?: GeneratedMedia; // New field for images/videos
}

export interface GeneratedMedia {
  type: 'image' | 'video';
  url: string;
  mimeType: string;
}

export interface Reminder {
  id: string;
  task: string;
  time: number; // Timestamp
  completed: boolean;
}

export interface Note {
  id: string;
  content: string;
  timestamp: number;
}

export interface UserPreferences {
  [key: string]: string; // e.g., "favorite_genre": "Sci-Fi", "diet": "Vegan"
}

export interface AppSettings {
  accentColor: string;
  userName: string;
  selectedVoiceURI: string | null;
  showTips: boolean;
  enableSoundEffects: boolean;
  preferences: UserPreferences;
}

export enum VoiceState {
  IDLE = 'IDLE',        // Doing nothing
  LISTENING_HOTWORD = 'LISTENING_HOTWORD', // Passive listening for "Terça-feira"
  LISTENING_ACTIVE = 'LISTENING_ACTIVE',   // Active command listening
  PROCESSING = 'PROCESSING', // Thinking/API call
  SPEAKING = 'SPEAKING',     // TTS Active
}

// Extend Window for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    webkitAudioContext: any;
    // Fix: Remove conflicting aistudio declaration. It is globally defined with type AIStudio.
    // aistudio: any;
  }
}
