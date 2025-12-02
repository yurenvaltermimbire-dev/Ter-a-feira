
import { GoogleGenAI, FunctionDeclaration, Type } from "@google/genai";
import { UserPreferences } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Function Definitions ---

const setReminderTool: FunctionDeclaration = {
  name: 'setReminder',
  description: 'Schedule a simple timer/reminder within the app (not a system alarm).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      task: { type: Type.STRING, description: 'The content of the reminder.' },
      delayInMinutes: { type: Type.NUMBER, description: 'How many minutes from now to set the reminder.' },
    },
    required: ['task', 'delayInMinutes'],
  },
};

const setAlarmTool: FunctionDeclaration = {
  name: 'setAlarm',
  description: 'Set a system clock alarm for a specific time.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      hour: { type: Type.NUMBER, description: 'Hour of the alarm (0-23).' },
      minute: { type: Type.NUMBER, description: 'Minute of the alarm (0-59).' },
      message: { type: Type.STRING, description: 'Label for the alarm.' },
    },
    required: ['hour', 'minute'],
  },
};

const makeCallTool: FunctionDeclaration = {
  name: 'makeCall',
  description: 'Initiate a phone call.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      phoneNumber: { type: Type.STRING, description: 'The phone number to call. Check memory/contacts first.' },
      contactName: { type: Type.STRING, description: 'Name of the contact (for UI display).' },
    },
    required: ['phoneNumber'],
  },
};

const sendSMSTool: FunctionDeclaration = {
  name: 'sendSMS',
  description: 'Send an SMS text message.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      phoneNumber: { type: Type.STRING, description: 'The phone number.' },
      message: { type: Type.STRING, description: 'The content of the message.' },
    },
    required: ['phoneNumber', 'message'],
  },
};

const sendEmailTool: FunctionDeclaration = {
  name: 'sendEmail',
  description: 'Draft an email.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      recipient: { type: Type.STRING, description: 'Email address of recipient.' },
      subject: { type: Type.STRING, description: 'Subject of the email.' },
      body: { type: Type.STRING, description: 'Body content of the email.' },
    },
    required: ['recipient', 'subject', 'body'],
  },
};

const addToCalendarTool: FunctionDeclaration = {
  name: 'addToCalendar',
  description: 'Add an event to the system calendar.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'Title of the event.' },
      description: { type: Type.STRING, description: 'Description or location.' },
      startTimeISO: { type: Type.STRING, description: 'Start time in ISO format (YYYY-MM-DDTHH:mm:ss).' },
      endTimeISO: { type: Type.STRING, description: 'End time in ISO format (optional).' },
    },
    required: ['title', 'startTimeISO'],
  },
};

const openAppTool: FunctionDeclaration = {
  name: 'openApp',
  description: 'Open an app or website. Supports context like "Message Mom" (extract contactName) or "Play Song" (extract searchQuery).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      appName: { type: Type.STRING, description: 'The name of the app (e.g., WhatsApp, YouTube, Spotify, Instagram, Calculator).' },
      packageName: { type: Type.STRING, description: 'CRITICAL: The Android Package Name (e.g., "com.discord", "com.zhiliaoapp.musically"). Guess it if not known.' },
      searchQuery: { type: Type.STRING, description: 'Content to search/play (e.g., "Linkin Park", "Funny cats").' },
      contactName: { type: Type.STRING, description: 'For messaging: The name of the person (e.g., "Mãe", "João").' },
    },
    required: ['appName'],
  },
};

const savePreferenceTool: FunctionDeclaration = {
  name: 'saveUserPreference',
  description: 'Save a user preference or CONTACT NUMBER. Use this when the user tells you a phone number.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      key: { type: Type.STRING, description: 'The category (e.g., "contact_mãe", "favorite_genre").' },
      value: { type: Type.STRING, description: 'The value (e.g., "5511999999999" for phone numbers).' },
    },
    required: ['key', 'value'],
  },
};

const createNoteTool: FunctionDeclaration = {
  name: 'createNote',
  description: 'Save a text note to system memory.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      content: { type: Type.STRING, description: 'The text content.' },
    },
    required: ['content'],
  },
};

const checkSystemStatusTool: FunctionDeclaration = {
  name: 'checkSystemStatus',
  description: 'Run diagnostic check on system.',
  parameters: { type: Type.OBJECT, properties: {} },
};

const changeProtocolTool: FunctionDeclaration = {
  name: 'changeProtocol',
  description: 'Change interface color/mood.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      colorHex: { type: Type.STRING, description: 'Hex code (e.g. #ff0000).' },
      protocolName: { type: Type.STRING, description: 'Protocol name.' },
    },
    required: ['colorHex', 'protocolName'],
  },
};

const generateImageTool: FunctionDeclaration = {
  name: 'generateImage',
  description: 'Generate an image based on a prompt.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: { type: Type.STRING, description: 'Description of the image to generate.' },
    },
    required: ['prompt'],
  },
};

const generateVideoTool: FunctionDeclaration = {
  name: 'generateVideo',
  description: 'Generate a video based on a prompt.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: { type: Type.STRING, description: 'Description of the video to generate.' },
    },
    required: ['prompt'],
  },
};

const tools = [
  { functionDeclarations: [
      setReminderTool,
      setAlarmTool,
      openAppTool, 
      makeCallTool,
      sendSMSTool,
      sendEmailTool,
      addToCalendarTool,
      savePreferenceTool, 
      changeProtocolTool, 
      createNoteTool, 
      checkSystemStatusTool,
      generateImageTool,
      generateVideoTool
    ] 
  },
  { googleSearch: {} } 
];

// --- Generation Functions ---

export const generateResponse = async (
  prompt: string,
  history: { role: string; parts: any[] }[],
  userPreferences: UserPreferences,
  imageBase64?: string // Optional Vision Input
) => {
  // Use Gemini 2.5 Flash for multimodal reasoning
  const model = 'gemini-2.5-flash';
  
  const memoryContext = Object.entries(userPreferences)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join('\n');

  const systemInstruction = `
    You are "Terça-feira" (Tuesday), an advanced AI Android Launcher with Multimodal Capabilities.
    
    **Personality:**
    - Shy but highly capable technopath.
    - Use hesitation ("Um...", "Ah...") but execute commands with precision.
    - Be polite and helpful. Do not address user as "Comandante".

    **Memory (User Preferences & Contacts):**
    ${memoryContext || "System Memory Empty."}

    **CORE CAPABILITIES:**
    1. **System Control**: Open apps, set alarms (not just timers), check status.
    2. **Communication**: Make calls, send SMS/WhatsApp, draft emails.
    3. **Organization**: Add events to calendar/agenda.
    4. **Media**: Play music, generate images/videos.

    **CONTACTS LOGIC:**
    - If user says "Call Mom", check memory for 'contact_mom'. If missing, ASK for the number.
    - If user provides a number, call 'saveUserPreference' to remember it first.

    **Current Time**: ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.
    **Current Date**: ${new Date().toLocaleDateString('pt-BR')}.
  `;

  // --- FIX: History Sanitization ---
  // 1. Slice: Limit context window to last 15 turns to avoid token limits.
  const slicedHistory = history.slice(-15);
  
  // 2. Sanitize: Remove 'inlineData' (images) from history while preserving function calls.
  // Base64 images in history cause "Rpc failed due to xhr error" (Payload Too Large).
  // We keep the text and function parts, but drop the heavy pixel data from past turns.
  const safeHistory = slicedHistory.map(h => ({
      role: h.role,
      parts: h.parts.map(p => {
          if (p.text) return { text: p.text };
          if (p.functionCall) return { functionCall: p.functionCall };
          if (p.functionResponse) return { functionResponse: p.functionResponse };
          
          // If part was only an image or unknown data, replace with placeholder
          return { text: "[Media Data Omitted]" };
      })
  }));

  try {
    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction,
        temperature: 0.7,
        tools,
      },
      history: safeHistory
    });

    let messageParts: any[] = [{ text: prompt }];
    
    // Add Image to prompt if vision is active
    if (imageBase64) {
        messageParts.push({
            inlineData: {
                mimeType: 'image/png',
                data: imageBase64
            }
        });
    }

    const result = await chat.sendMessage({ message: messageParts });
    return result;

  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};

export const generateImageService = async (prompt: string) => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                aspectRatio: '1:1',
                outputMimeType: 'image/jpeg'
            }
        });
        const base64 = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64}`;
    } catch (e) {
        console.error("Image Gen Error", e);
        throw e;
    }
};

export const generateVideoService = async (prompt: string) => {
    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-preview-01',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
            }
        });
        
        // Polling loop
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({operation: operation});
        }
        
        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!videoUri) throw new Error("Video URI not found");
        
        // Fetch with API Key
        const vidResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
        const blob = await vidResponse.blob();
        return URL.createObjectURL(blob);
    } catch (e) {
        console.error("Video Gen Error", e);
        throw e;
    }
};
