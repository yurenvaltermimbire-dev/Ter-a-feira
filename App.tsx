
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Message, Reminder, VoiceState, AppSettings, UserPreferences, Note, GeneratedMedia } from './types';
import { generateResponse, generateImageService, generateVideoService } from './services/geminiService';

// --- Icons ---
const Icons = {
  Mic: () => <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>,
  MicOff: () => <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>,
  Settings: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>,
  Chat: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>,
  Close: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  Send: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>,
  Apps: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
  Chrome: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle><line x1="21.17" y1="8" x2="12" y2="8"></line><line x1="3.95" y1="6.06" x2="8.54" y2="14"></line><line x1="10.88" y1="21.94" x2="15.46" y2="14"></line></svg>,
  Home: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>,
  Eye: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
};

// --- App Definitions ---
const ALL_APPS = [
  { name: 'WhatsApp', url: 'https://web.whatsapp.com', icon: '💬', pkg: 'com.whatsapp', bg: '#075e54', intentPrefix: 'whatsapp://send?phone=' },
  { name: 'YouTube', url: 'https://youtube.com', icon: '▶️', pkg: 'com.google.android.youtube', bg: '#FF0000', searchIntent: 'https://www.youtube.com/results?search_query=' },
  { name: 'Chrome', url: 'https://google.com', icon: '🌐', pkg: 'com.android.chrome', bg: '#4285F4' },
  { name: 'Spotify', url: 'https://open.spotify.com', icon: '🎵', pkg: 'com.spotify.music', bg: '#1DB954', searchIntent: 'spotify:search:' },
  { name: 'Instagram', url: 'https://instagram.com', icon: '📸', pkg: 'com.instagram.android', bg: '#E1306C' },
  { name: 'Netflix', url: 'https://netflix.com', icon: '🍿', pkg: 'com.netflix.mediaclient', bg: '#E50914', searchIntent: 'http://www.netflix.com/search/' },
  { name: 'Twitter', url: 'https://twitter.com', icon: '🐦', pkg: 'com.twitter.android', bg: '#1DA1F2' },
  { name: 'Maps', url: 'https://maps.google.com', icon: '🗺️', pkg: 'com.google.android.apps.maps', bg: '#34A853', searchIntent: 'geo:0,0?q=' },
  { name: 'Gmail', url: 'https://mail.google.com', icon: '✉️', pkg: 'com.google.android.gm', bg: '#D44638' },
  { name: 'Galeria', icon: '🖼️', pkg: 'com.google.android.apps.photos', bg: '#Fbbc05' },
  { name: 'Câmera', icon: '📷', pkg: 'com.android.camera2', bg: '#333' },
  { name: 'Relógio', icon: '⏰', pkg: 'com.google.android.deskclock', bg: '#202124' },
  { name: 'Config.', icon: '⚙️', pkg: 'com.android.settings', bg: '#607d8b' },
  { name: 'Free Fire', icon: '🔫', pkg: 'com.dts.freefireth', bg: '#ff9800' },
  { name: 'Roblox', icon: '🧱', pkg: 'com.roblox.client', bg: '#b71c1c' },
  { name: 'Calculadora', icon: '🧮', pkg: 'com.google.android.calculator', bg: '#4a4a4a' },
  { name: 'Telefone', icon: '📞', pkg: 'com.google.android.dialer', bg: '#0b57d0' }
];

const GREETINGS = [
    "Sistemas online. Bem vindo de volta.",
    "Inicialização completa. Ah... olá.",
    "Hum... olá! Estou pronta para ajudar.",
    "Terça-feira online. O que vamos fazer hoje?",
];

// --- Holographic Data Rain Component ---
const DataRain = ({ color }: { color: string }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const columns = Math.floor(window.innerWidth / 20);
        const drops: number[] = new Array(columns).fill(1);
        const chars = "010101XYZAAB";

        const draw = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = color; 
            ctx.font = '15px monospace';

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(text, i * 20, drops[i] * 20);
                if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        };
        const interval = setInterval(draw, 50);
        return () => clearInterval(interval);
    }, [color]);

    return <canvas ref={canvasRef} className="absolute inset-0 z-0 opacity-20 pointer-events-none" />;
};


const App: React.FC = () => {
  // --- State ---
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
        const saved = localStorage.getItem('tf_messages');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
  });
  
  const [reminders, setReminders] = useState<Reminder[]>(() => {
     try {
         const saved = localStorage.getItem('tf_reminders');
         return saved ? JSON.parse(saved) : [];
     } catch (e) { return []; }
  });

  const [voiceState, setVoiceState] = useState<VoiceState>(VoiceState.IDLE);
  const [micEnabled, setMicEnabled] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [appsDrawerOpen, setAppsDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fanOpen, setFanOpen] = useState(false); // Radial Menu
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  // App Overlay State: If !null, we are in "App Mode"
  const [activeApp, setActiveApp] = useState<{name: string, bg: string, url?: string} | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => {
      const saved = localStorage.getItem('tf_settings');
      return saved ? JSON.parse(saved) : { 
        accentColor: '#00f0ff', 
        userName: 'User', 
        selectedVoiceURI: null,
        showTips: true,
        enableSoundEffects: true,
        preferences: {}
      };
  });

  const [inputText, setInputText] = useState("");
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatHistoryRef = useRef<{ role: string; parts: any[] }[]>([]);

  // --- Persistence Effects ---
  useEffect(() => {
     localStorage.setItem('tf_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
      localStorage.setItem('tf_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
      localStorage.setItem('tf_reminders', JSON.stringify(reminders));
  }, [reminders]);

  // --- Rehydrate API History from Saved Messages ---
  useEffect(() => {
      // Rebuild the conversation history for the AI when the app loads
      if (chatHistoryRef.current.length === 0 && messages.length > 0) {
          // Map stored UI messages back to Gemini API format
          chatHistoryRef.current = messages.map(msg => ({
              role: msg.sender === 'user' ? 'user' : 'model',
              // We only restore text to history to save bandwidth/complexity. 
              // Images displayed in UI are loaded from URL, but not sent back to API history here.
              parts: [{ text: msg.text }] 
          }));
          console.log("Memory restored:", chatHistoryRef.current.length, "turns.");
      }
  }, []);

  // --- Sound Effects ---
  const playSound = (type: 'active' | 'success' | 'boot' | 'click') => {
    if (!settings.enableSoundEffects) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;
      if (type === 'active') {
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
        osc.start();
        osc.stop(now + 0.2);
      } else if (type === 'boot') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.linearRampToValueAtTime(400, now + 1.0);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.03, now + 0.5);
        gain.gain.linearRampToValueAtTime(0, now + 1.5);
        osc.start();
        osc.stop(now + 1.5);
      } else if (type === 'click') {
        osc.frequency.setValueAtTime(800, now);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.05);
        osc.start();
        osc.stop(now + 0.05);
      }
    } catch(e) {}
  };

  // --- Boot Sequence ---
  const startBoot = () => {
    playSound('boot');
    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      setBootProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setIsInitialized(true);
        const randomGreeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
        speak(randomGreeting);
      }
    }, 25);
  };

  // --- Voice & TTS ---
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      if (!settings.selectedVoiceURI) {
        const ptVoice = voices.find(v => v.lang.includes('pt-BR'));
        if (ptVoice) setSettings(s => ({ ...s, selectedVoiceURI: ptVoice.voiceURI }));
      }
    };
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  }, [settings.selectedVoiceURI]);

  const speak = useCallback((text: string) => {
    if (voiceState === VoiceState.SPEAKING) window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    if (settings.selectedVoiceURI) {
      const voice = availableVoices.find(v => v.voiceURI === settings.selectedVoiceURI);
      if (voice) utterance.voice = voice;
    }
    utterance.rate = 1.05; 
    utterance.pitch = 1.2; 
    utterance.volume = 0.9;
    
    utterance.onstart = () => setVoiceState(VoiceState.SPEAKING);
    utterance.onend = () => {
       if (micEnabled) {
           setVoiceState(VoiceState.LISTENING_HOTWORD);
           startRecognition('hotword');
       } else {
           setVoiceState(VoiceState.IDLE);
       }
    };
    
    window.speechSynthesis.speak(utterance);
  }, [availableVoices, settings.selectedVoiceURI, micEnabled]);

  const startRecognition = useCallback((mode: 'hotword' | 'active') => {
    if (!('webkitSpeechRecognition' in window)) return;
    if (!micEnabled) return; // Prevent start if disabled

    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch(e) {}
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = mode === 'hotword';
    recognition.interimResults = mode === 'active'; 

    recognition.onstart = () => {
      setVoiceState(mode === 'hotword' ? VoiceState.LISTENING_HOTWORD : VoiceState.LISTENING_ACTIVE);
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join('').toLowerCase();

      if (mode === 'hotword') {
        if (transcript.includes('terça-feira') || transcript.includes('terça feira')) {
            playSound('active');
            recognition.abort(); 
            setTimeout(() => startRecognition('active'), 200);
        }
      } else {
         if (event.results[0].isFinal) {
             handleUserMessage(transcript);
         }
      }
    };

    recognition.onend = () => {
      // Only restart if mic is enabled and not speaking/processing
      if (micEnabled) {
          if (mode === 'hotword' && voiceState !== VoiceState.SPEAKING && voiceState !== VoiceState.PROCESSING) {
              try { recognition.start(); } catch(e) {}
          }
          if (mode === 'active' && voiceState !== VoiceState.PROCESSING) {
              setVoiceState(VoiceState.LISTENING_HOTWORD);
              setTimeout(() => startRecognition('hotword'), 500);
          }
      } else {
          setVoiceState(VoiceState.IDLE);
      }
    };

    recognitionRef.current = recognition;
    try { recognition.start(); } catch(e) {}
  }, [voiceState, settings.enableSoundEffects, micEnabled]);


  // Handle Mic Toggle
  useEffect(() => {
    if (micEnabled && isInitialized) {
        setVoiceState(VoiceState.LISTENING_HOTWORD);
        startRecognition('hotword');
    } else {
        setVoiceState(VoiceState.IDLE);
        if (recognitionRef.current) {
            try { recognitionRef.current.abort(); } catch(e) {}
        }
    }
  }, [micEnabled, isInitialized]);


  // --- Screen Vision Logic ---
  const captureScreen = async () => {
    try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const track = stream.getVideoTracks()[0];
        const imageCapture = new (window as any).ImageCapture(track);
        const bitmap = await imageCapture.grabFrame();
        
        // Convert to Base64
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(bitmap, 0, 0);
        const base64 = canvas.toDataURL('image/png').split(',')[1];
        
        // Stop stream immediately after capture
        track.stop();
        return base64;
    } catch (e) {
        speak("Não consegui capturar a tela. Preciso de permissão.");
        return null;
    }
  };

  const toggleScreenVision = async () => {
      speak("Modo de visão ativado. Selecione a janela para eu ver.");
      setIsScreenSharing(true);
      const image = await captureScreen();
      setIsScreenSharing(false);
      
      if (image) {
          setChatOpen(true);
          handleUserMessage("O que está na minha tela?", image);
      }
  };


  // --- Logic Handling ---

  const launchApp = (appName: string, pkgName: string, context?: string, isIntent = false) => {
      // 1. Android Native Intent Logic
      if (/Android/i.test(navigator.userAgent)) {
          let intentUrl = `intent:#Intent;package=${pkgName};S.browser_fallback_url=${encodeURIComponent(`market://details?id=${pkgName}`)};end`;
          
          if (isIntent && context) {
              intentUrl = context; 
          } else if (context) {
              if (pkgName === 'com.google.android.apps.maps') {
                  intentUrl = `geo:0,0?q=${encodeURIComponent(context)}`;
              } else if (pkgName === 'com.spotify.music') {
                  intentUrl = `intent:#Intent;action=android.intent.action.VIEW;data=${encodeURIComponent(`spotify:search:${context}`)};package=${pkgName};end`;
              } else if (pkgName === 'com.google.android.youtube') {
                   intentUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(context)}`;
              }
          }
          window.location.href = intentUrl;
      } 
      
      // 2. Desktop/Web Demo Logic
      const visualApp = ALL_APPS.find(a => a.pkg === pkgName || a.name.toLowerCase() === appName.toLowerCase());
      
      let webUrl = visualApp?.url || `https://google.com/search?q=${appName}`;
      if (context && pkgName === 'com.google.android.youtube') {
          webUrl = `https://youtube.com/results?search_query=${encodeURIComponent(context)}`;
      }

      setActiveApp({ 
          name: visualApp ? visualApp.name : appName, 
          bg: visualApp ? visualApp.bg : '#333', 
          url: webUrl 
      });
      setAppsDrawerOpen(false);
      setFanOpen(false);
      speak(`Abrindo ${appName}`);
  };

  const closeApp = () => {
      setActiveApp(null);
      speak("Minimizando.");
  };

  const executeTools = async (toolsCall: any) => {
      if (!toolsCall) return null;
      const responses = [];

      for (const fc of toolsCall.functionCalls) {
        const { name, args } = fc;
        
        if (name === 'setReminder') {
          const delay = args.delayInMinutes || 1;
          setTimeout(() => {
             speak(`Com licença, lembrete: ${args.task}`);
             alert(`⏰ Lembrete: ${args.task}`);
          }, delay * 60 * 1000);
          
          // Save reminder locally
          setReminders(prev => [...prev, { id: Date.now().toString(), task: args.task, time: Date.now() + (delay * 60000), completed: false }]);
          
          responses.push({ functionResponse: { name, response: { result: `Agendado.` } } });
        }
        else if (name === 'setAlarm') {
             const { hour, minute, message } = args;
             
             if (/Android/i.test(navigator.userAgent)) {
                 // Android Intent for Alarm
                 const intent = `intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=${hour};i.android.intent.extra.alarm.MINUTES=${minute};S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent(message || 'Alarme')};end`;
                 window.location.href = intent;
                 responses.push({ functionResponse: { name, response: { result: `Alarme configurado no sistema Android.` } } });
             } else {
                 // Web Simulation
                 const now = new Date();
                 const alarmTime = new Date();
                 alarmTime.setHours(hour, minute, 0, 0);
                 if (alarmTime < now) alarmTime.setDate(alarmTime.getDate() + 1);
                 
                 const msUntil = alarmTime.getTime() - now.getTime();
                 
                 setTimeout(() => {
                     speak(`Alarme: ${message || 'Hora de acordar'}`);
                     playSound('active');
                     alert(`⏰ ALARME: ${hour}:${minute} - ${message || 'Hora!'}`);
                 }, msUntil);
                 
                 responses.push({ functionResponse: { name, response: { result: `Alarme simulado para ${hour}:${minute}.` } } });
             }
        }
        else if (name === 'makeCall') {
             const { phoneNumber } = args;
             if(phoneNumber) {
                 window.location.href = `tel:${phoneNumber.replace(/\s+/g, '')}`;
                 responses.push({ functionResponse: { name, response: { result: `Chamando ${phoneNumber}.` } } });
             } else {
                 responses.push({ functionResponse: { name, response: { result: `Erro: Número não fornecido.` } } });
             }
        }
        else if (name === 'sendSMS') {
             const { phoneNumber, message } = args;
             // Universal SMS protocol works on both Android and iOS
             const protocol = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?';
             window.location.href = `sms:${phoneNumber}${protocol}body=${encodeURIComponent(message)}`;
             responses.push({ functionResponse: { name, response: { result: `Abrindo app de mensagens.` } } });
        }
        else if (name === 'sendEmail') {
             const { recipient, subject, body } = args;
             window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
             responses.push({ functionResponse: { name, response: { result: `Abrindo cliente de email.` } } });
        }
        else if (name === 'addToCalendar') {
             const { title, description, startTimeISO, endTimeISO } = args;
             
             if (/Android/i.test(navigator.userAgent)) {
                 // Android Calendar Intent
                 // Convert ISO to millis
                 const startMillis = new Date(startTimeISO).getTime();
                 const endMillis = endTimeISO ? new Date(endTimeISO).getTime() : startMillis + (60 * 60 * 1000);
                 
                 const intent = `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/event;l.beginTime=${startMillis};l.endTime=${endMillis};S.title=${encodeURIComponent(title)};S.description=${encodeURIComponent(description || '')};end`;
                 window.location.href = intent;
                 responses.push({ functionResponse: { name, response: { result: `Evento enviado para o calendário Android.` } } });
             } else {
                 // Web Fallback: Google Calendar Link
                 const fmt = (d: string) => d.replace(/[-:]/g, '').split('.')[0] + 'Z'; // Basic ISO cleanup for GCal
                 // Note: Simple conversion, assuming UTC/Local handling by browser for demo
                 const s = new Date(startTimeISO).toISOString().replace(/-|:|\.\d\d\d/g,""); 
                 const e = endTimeISO ? new Date(endTimeISO).toISOString().replace(/-|:|\.\d\d\d/g,"") : s;
                 
                 const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(description || '')}&dates=${s}/${e}`;
                 window.open(gcalUrl, '_blank');
                 responses.push({ functionResponse: { name, response: { result: `Evento aberto no Google Calendar Web.` } } });
             }
        }
        else if (name === 'openApp') {
           const { appName, searchQuery, contactName, packageName } = args;
           const localApp = ALL_APPS.find(a => a.name.toLowerCase().includes(appName.toLowerCase()));
           const finalPackage = packageName || localApp?.pkg;

           if (!finalPackage) {
                window.open(`https://google.com/search?q=${appName}`, '_blank');
                responses.push({ functionResponse: { name, response: { result: `App não identificado. Buscando no Google.` } } });
                continue;
           }

           let finalResult = "";
           
           if ((appName.toLowerCase().includes('whatsapp') || finalPackage === 'com.whatsapp') && contactName) {
               const key = `contact_${contactName.toLowerCase()}`;
               const savedNumber = settings.preferences[key];
               if (savedNumber) {
                   const cleanNum = savedNumber.replace(/\D/g,'');
                   const intent = `whatsapp://send?phone=${cleanNum}`;
                   launchApp(appName, finalPackage, intent, true);
                   finalResult = `Abrindo conversa com ${contactName}.`;
               } else {
                   finalResult = `CONTATO_NAO_ENCONTRADO`; 
               }
           } 
           else if (searchQuery) {
               launchApp(appName, finalPackage, searchQuery);
               finalResult = `Pesquisando ${searchQuery} no ${appName}.`;
           } 
           else {
               launchApp(appName, finalPackage);
               finalResult = `Iniciando ${appName}.`;
           }
           responses.push({ functionResponse: { name, response: { result: finalResult } } });
        }
        else if (name === 'saveUserPreference') {
            const { key, value } = args;
            setSettings(prev => ({
                ...prev,
                preferences: { ...prev.preferences, [key]: value }
            }));
            responses.push({ functionResponse: { name, response: { result: `Salvo: ${key} = ${value}` } } });
        }
        else if (name === 'createNote') {
             responses.push({ functionResponse: { name, response: { result: `Nota salva.` } } });
        }
        else if (name === 'checkSystemStatus') {
             responses.push({ functionResponse: { name, response: { result: `Sistemas funcionais. Bateria 98%.` } } });
        }
        else if (name === 'changeProtocol') {
            setSettings(prev => ({ ...prev, accentColor: args.colorHex }));
            responses.push({ functionResponse: { name, response: { result: `Protocolo alterado.` } } });
        }
        // --- NEW GENERATION TOOLS ---
        else if (name === 'generateImage') {
            try {
                speak("Gerando imagem, aguarde um momento...");
                const imageUrl = await generateImageService(args.prompt);
                
                // Add to chat immediately
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    text: `Imagem gerada: ${args.prompt}`,
                    sender: 'bot',
                    timestamp: Date.now(),
                    media: { type: 'image', url: imageUrl, mimeType: 'image/jpeg' }
                }]);
                
                responses.push({ functionResponse: { name, response: { result: `Imagem gerada com sucesso.` } } });
            } catch (e) {
                responses.push({ functionResponse: { name, response: { result: `Erro ao gerar imagem.` } } });
            }
        }
        else if (name === 'generateVideo') {
            try {
                speak("Renderizando vídeo. Isso pode levar alguns minutos...");
                const videoUrl = await generateVideoService(args.prompt);
                
                 setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    text: `Vídeo gerado: ${args.prompt}`,
                    sender: 'bot',
                    timestamp: Date.now(),
                    media: { type: 'video', url: videoUrl, mimeType: 'video/mp4' }
                }]);
                
                responses.push({ functionResponse: { name, response: { result: `Vídeo gerado com sucesso.` } } });
            } catch (e) {
                responses.push({ functionResponse: { name, response: { result: `Erro ao gerar vídeo.` } } });
            }
        }
      }
      return responses;
  };

  const handleUserMessage = async (text: string, visionImage?: string) => {
    if (!text.trim() && !visionImage) return;
    setVoiceState(VoiceState.PROCESSING);
    
    // Add User Message
    setMessages(prev => [...prev, { id: Date.now().toString(), text, sender: 'user', timestamp: Date.now() }]);
    chatHistoryRef.current.push({ role: 'user', parts: [{ text }] });

    try {
      const result = await generateResponse(text, chatHistoryRef.current, settings.preferences, visionImage);
      const candidate = result.candidates?.[0];
      const content = candidate?.content;

      if (!content) throw new Error("No content");

      let botText = "";
      const functionCalls = content.parts?.find(p => p.functionCall);
      
      if (functionCalls) {
           const toolResponses = await executeTools({ functionCalls: content.parts.filter(p => p.functionCall).map(p => p.functionCall) });
           
           const contactError = toolResponses?.find(r => r.functionResponse.response.result === 'CONTATO_NAO_ENCONTRADO');
           
           if (contactError) {
                chatHistoryRef.current.push({ role: 'model', parts: content.parts! });
                chatHistoryRef.current.push({ 
                    role: 'function', 
                    parts: toolResponses!.map(tr => ({ functionResponse: tr.functionResponse }))
                });
                const followUp = await generateResponse("Ocorreu um erro: CONTATO_NAO_ENCONTRADO. Pergunte ao usuário o número.", chatHistoryRef.current, settings.preferences);
                botText = followUp.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || "Preciso do número do contato.";
           } else {
               const textPart = content.parts?.find(p => p.text);
               botText = textPart?.text || "Processado.";
           }
      } else {
          botText = content.parts?.map(p => p.text).join('') || "";
      }

      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: botText, sender: 'bot', timestamp: Date.now() }]);
      chatHistoryRef.current.push({ role: 'model', parts: [{ text: botText }] });
      speak(botText);

    } catch (error) {
      console.error(error);
      const err = "Erro no sistema ou falha de conexão.";
      setMessages(prev => [...prev, { id: Date.now().toString(), text: err, sender: 'bot', timestamp: Date.now() }]);
      speak(err);
      // Reset voice state to idle on error so we can try again
      setVoiceState(VoiceState.IDLE);
    }
  };

  // --- Render ---

  if (!isInitialized) {
      return (
          <div className="h-screen w-screen bg-bg flex flex-col items-center justify-center relative cursor-pointer font-mono" onClick={startBoot}>
             <div className="scanlines"></div>
             {bootProgress === 0 ? (
                <div className="animate-pulse flex flex-col items-center gap-4">
                  <div className="w-24 h-24 border-2 border-dashed border-accent rounded-full animate-spin-slow flex items-center justify-center">
                    <span className="text-accent text-3xl font-bold tracking-widest">TF</span>
                  </div>
                  <h1 className="text-accent text-2xl tracking-[0.3em]">SYSTEM OFFLINE</h1>
                  <p className="text-muted text-sm blink">TOQUE PARA INICIAR</p>
                </div>
             ) : (
                <div className="w-64 z-10">
                   <div className="flex justify-between text-xs text-accent mb-2">
                      <span>LOADING KERNEL</span>
                      <span>{bootProgress}%</span>
                   </div>
                   <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-accent transition-all duration-75" style={{ width: `${bootProgress}%` }}></div>
                   </div>
                </div>
             )}
          </div>
      );
  }

  const dynamicStyle = { '--accent-color': settings.accentColor } as React.CSSProperties;
  const isOverlay = activeApp !== null;

  return (
    <div className="relative h-screen w-screen bg-bg text-white overflow-hidden font-sans select-none" style={dynamicStyle}>
      
      {/* Background / Active App View */}
      {activeApp ? (
          <div className="absolute inset-0 z-0 bg-black flex flex-col">
              <div className="flex-1 w-full h-full relative" style={{ backgroundColor: activeApp.bg }}>
                   {activeApp.url ? (
                       <div className="w-full h-full flex flex-col items-center justify-center text-white/50">
                           <h1 className="text-4xl font-bold mb-4">{activeApp.name}</h1>
                           <div className="mt-8 p-4 border border-white/20 rounded-lg max-w-md text-center text-sm">
                               (Simulação: Em Android, o app nativo abriria aqui.)
                           </div>
                       </div>
                   ) : (
                       <div className="w-full h-full flex items-center justify-center text-white">
                           <h1 className="text-6xl font-bold opacity-20">{activeApp.name}</h1>
                       </div>
                   )}
                   <button onClick={closeApp} className="absolute top-4 left-4 p-3 bg-black/40 backdrop-blur rounded-full text-white hover:bg-white/20 z-20"><Icons.Home /></button>
              </div>
          </div>
      ) : (
          <>
            <div className="absolute inset-0 bg-grid opacity-20"></div>
            <DataRain color={settings.accentColor} />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50 pointer-events-none"></div>
            <div className="scanlines opacity-30"></div>
            
            {/* Top Status Bar */}
            <div className="absolute top-0 w-full p-2 flex justify-between items-center text-xs font-mono text-accent/80 z-20 px-4 border-b border-accent/10 bg-black/20 backdrop-blur-sm">
              <span>{new Date().toLocaleTimeString()}</span>
              <span className={`${voiceState === VoiceState.LISTENING_ACTIVE ? 'text-red-500 animate-pulse' : 'text-accent'}`}>
                 PROTOCOL: {voiceState}
              </span>
              <div className="flex items-center gap-4">
                  <span>BAT: 100%</span>
                  <button 
                    onClick={() => setMicEnabled(!micEnabled)}
                    className={`w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 transition-colors ${!micEnabled ? 'text-red-500' : ''}`}
                    title={micEnabled ? "Desativar Microfone" : "Ativar Microfone"}
                  >
                      {micEnabled ? <div className="w-4 h-4"><Icons.Mic /></div> : <div className="w-4 h-4"><Icons.MicOff /></div>}
                  </button>
              </div>
            </div>
          </>
      )}

      {/* --- Main Interface (Center or Corner Overlay) --- */}
      <div className={`absolute z-30 transition-all duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1)] flex items-center justify-center
          ${isOverlay ? 'bottom-8 right-8 w-24 h-24' : 'inset-0 w-full h-full'}
      `}>
         
         {/* Radial/Fan Menu (Only visible in Main Mode) */}
         <div className={`absolute w-[360px] h-[360px] flex items-center justify-center transition-all duration-500 ease-out 
             ${(fanOpen && !isOverlay) ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none'}`}>
             
             <div className="absolute inset-0 border border-accent/20 rounded-full animate-spin-slow"></div>
             {/* Fan Buttons */}
             <button onClick={() => setSettingsOpen(true)} className="absolute top-2 w-16 h-16 bg-card border border-accent/30 rounded-full flex items-center justify-center text-accent hover:bg-accent hover:text-black transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-110"><Icons.Settings /></button>
             <button onClick={() => setChatOpen(true)} className="absolute right-2 w-16 h-16 bg-card border border-accent/30 rounded-full flex items-center justify-center text-accent hover:bg-accent hover:text-black transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-110"><Icons.Chat /></button>
             <button onClick={() => setAppsDrawerOpen(true)} className="absolute bottom-2 w-16 h-16 bg-card border border-accent/30 rounded-full flex items-center justify-center text-accent hover:bg-accent hover:text-black transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-110"><Icons.Apps /></button>
             <button onClick={() => window.open('https://google.com', '_blank')} className="absolute left-2 w-16 h-16 bg-card border border-accent/30 rounded-full flex items-center justify-center text-accent hover:bg-accent hover:text-black transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-110"><Icons.Chrome /></button>
             {/* New Vision Button */}
             <button onClick={toggleScreenVision} className="absolute top-[50%] left-[85%] w-14 h-14 bg-card border border-accent/30 rounded-full flex items-center justify-center text-accent hover:bg-accent hover:text-black transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:scale-110" title="Visão"><Icons.Eye /></button>
         </div>

         {/* Reactor Orb */}
         <div 
            onClick={() => { playSound('click'); if(!isOverlay) setFanOpen(!fanOpen); }}
            className={`relative flex items-center justify-center cursor-pointer transition-all duration-700
                ${isOverlay ? 'w-20 h-20' : 'w-48 h-48'}
                ${fanOpen && !isOverlay ? 'rotate-90' : ''}
            `}
         >
             <div className={`absolute inset-0 rounded-full bg-accent/10 blur-xl transition-all duration-300 ${voiceState === VoiceState.LISTENING_ACTIVE ? 'scale-150 opacity-80' : 'scale-100 opacity-30'}`}></div>
             
             {/* Tech Rings */}
             <div className="absolute inset-0 animate-[spin_10s_linear_infinite]">
                 <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-accent opacity-40" style={{strokeWidth: 0.5}}>
                    <circle cx="50" cy="50" r="48" strokeDasharray="10 5" />
                    <circle cx="50" cy="50" r="40" strokeOpacity="0.5" />
                 </svg>
             </div>
             <div className={`absolute inset-2 animate-[spin_6s_linear_infinite_reverse]`}>
                  <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-accent opacity-60" style={{strokeWidth: 1}}>
                    <path d="M50 10 A40 40 0 0 1 90 50" />
                    <path d="M50 90 A40 40 0 0 1 10 50" />
                 </svg>
             </div>

             {/* Core */}
             <div className={`absolute rounded-full flex items-center justify-center transition-all duration-300 
                 ${isOverlay ? 'w-12 h-12 border border-accent/50 bg-black/60 backdrop-blur' : 'w-24 h-24 border border-accent/50 bg-black/20'}
                 shadow-[0_0_20px_var(--accent-color)]
             `}>
                 <div className={`absolute inset-0 rounded-full bg-accent transition-all duration-100 
                     ${voiceState === VoiceState.LISTENING_ACTIVE ? 'animate-ping opacity-30' : 'opacity-0'}
                 `}></div>
                 <span className={`font-mono font-bold tracking-widest text-accent filter drop-shadow-[0_0_5px_var(--accent-color)] transition-all duration-300
                     ${isOverlay ? 'text-xs' : 'text-3xl'}
                     ${voiceState === VoiceState.LISTENING_ACTIVE ? 'text-white' : ''}
                 `}>
                     {voiceState === VoiceState.LISTENING_ACTIVE ? <div className="w-1/2 h-1/2 animate-pulse"><Icons.Mic /></div> : 'TF'}
                 </span>
             </div>
         </div>
      </div>

      {/* --- Overlay Panels --- */}
      
      {/* App Drawer */}
      <div className={`absolute inset-x-0 bottom-0 h-[70vh] glass-panel rounded-t-3xl transition-transform duration-500 z-40 p-6 flex flex-col ${appsDrawerOpen ? 'translate-y-0' : 'translate-y-full'}`}>
         <div className="flex justify-between items-center mb-6">
            <h2 className="text-accent font-mono text-xl">APPLICATIONS</h2>
            <button onClick={() => setAppsDrawerOpen(false)}><Icons.Close /></button>
         </div>
         <div className="grid grid-cols-4 gap-4 overflow-y-auto pb-10">
            {ALL_APPS.map(app => (
                <button key={app.name} onClick={() => launchApp(app.name, app.pkg)} className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-white/5 active:scale-95 transition-all">
                    <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-2xl border border-white/10 shadow-lg" style={{borderColor: app.bg}}>
                        {app.icon}
                    </div>
                    <span className="text-xs text-center text-gray-300">{app.name}</span>
                </button>
            ))}
         </div>
      </div>

      {/* Chat */}
      <div className={`absolute inset-0 bg-bg/95 z-50 flex flex-col transition-all duration-300 ${chatOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none scale-95'}`}>
          <div className="flex items-center justify-between p-4 border-b border-white/10 glass-panel">
              <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-mono font-bold">TF</div>
                  <h2 className="font-mono text-accent">TERÇA-FEIRA</h2>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-muted hover:text-white"><Icons.Close /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-sm flex flex-col gap-2 ${msg.sender === 'user' ? 'bg-accent/10 border border-accent/20 text-accent-50 rounded-tr-none' : 'bg-card border border-white/5 text-gray-300 rounded-tl-none'}`}>
                          {/* Image/Video Rendering */}
                          {msg.media && (
                             msg.media.type === 'image' ? 
                               <img src={msg.media.url} alt="Generated" className="rounded-lg max-h-60 object-contain border border-white/10" /> :
                               <video src={msg.media.url} controls className="rounded-lg max-h-60 border border-white/10" />
                          )}
                          <span>{msg.text}</span>
                      </div>
                  </div>
              ))}
              <div ref={chatEndRef} />
          </div>
          <div className="p-4 border-t border-white/10 glass-panel">
              <div className="flex gap-2">
                  <input 
                    className="flex-1 bg-black/40 border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:border-accent"
                    placeholder="Comando ou /create [prompt]"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (handleUserMessage(inputText), setInputText(''))}
                  />
                  <button onClick={() => { handleUserMessage(inputText); setInputText(''); }} className="w-10 h-10 rounded-full bg-accent text-black flex items-center justify-center"><Icons.Send /></button>
              </div>
          </div>
      </div>

      {/* Settings */}
      <div className={`absolute inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center transition-opacity duration-300 ${settingsOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="w-[90%] max-w-md bg-card border border-accent/20 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
              <h2 className="text-xl font-mono text-accent mb-6 flex items-center gap-2"><Icons.Settings /> CONFIG</h2>
              <div className="space-y-4">
                  <div>
                      <label className="text-xs text-muted block mb-2">INTERFACE COLOR</label>
                      <div className="flex gap-3">
                          {['#00f0ff', '#ff0055', '#00ff66', '#ffaa00', '#ffffff'].map(c => (
                              <button key={c} onClick={() => setSettings(s => ({...s, accentColor: c}))} className={`w-8 h-8 rounded-full border-2 ${settings.accentColor === c ? 'border-white scale-110' : 'border-transparent'}`} style={{backgroundColor: c}} />
                          ))}
                      </div>
                  </div>
                  <div>
                      <label className="text-xs text-muted block mb-2">VOICE SYNTHESIS</label>
                      <select className="w-full bg-black/30 border border-white/10 rounded-lg p-2 text-sm text-gray-300" value={settings.selectedVoiceURI || ''} onChange={(e) => setSettings(s => ({...s, selectedVoiceURI: e.target.value}))}>
                          {availableVoices.map(v => (
                              <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
                          ))}
                      </select>
                  </div>
              </div>
              <div className="mt-8 flex justify-end">
                  <button onClick={() => setSettingsOpen(false)} className="px-4 py-2 rounded-lg border border-white/10 text-sm hover:bg-white/5">CLOSE</button>
              </div>
          </div>
      </div>

    </div>
  );
};

export default App;
