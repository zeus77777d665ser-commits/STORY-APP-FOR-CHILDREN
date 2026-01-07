
import { GoogleGenAI, Type } from "@google/genai";
import { Character, StoryBeat } from "../types";

const API_KEY = process.env.API_KEY || "";

/**
 * Common helper to ensure prompts lead to high-quality, text-free images.
 */
const cleanPrompt = (prompt: string) => 
  `${prompt}. STRICTLY NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO ALPHABET, NO SYMBOLS, NO CAPTIONS. High-quality children's storybook illustration style, vibrant and magical.`;

export const generateIllustration = async (prompt: string, style: string = "child-friendly illustration"): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: cleanPrompt(`${style} of: ${prompt}`) }]
    },
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

/**
 * Generates a full scene image based on the current narration and active character.
 */
export const generateSceneImage = async (narration: string, characterDesc: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const prompt = cleanPrompt(`A magical scene where ${characterDesc} is involved in this event: ${narration}`);
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: { aspectRatio: "16:9" }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No scene generated");
};

export const getNextStoryBeat = async (
  currentHistory: any[],
  characters: Character[],
  userAction?: string
): Promise<StoryBeat> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const characterContext = characters.map(c => `${c.name} (ID: ${c.id}, Personality: ${c.personality})`).join(", ");
  
  const systemInstruction = `
    You are a professional children's storyteller. You tell magical, engaging stories in Persian (Farsi).
    Available Characters: ${characterContext}.
    Rules:
    1. Provide output strictly in JSON format.
    2. narration: 2-3 engaging sentences in Farsi.
    3. activeCharacterId: MUST be one of the IDs from the list above if a character is speaking or active.
    4. emotion: Reflect the scene mood.
    5. When isChoice is true, provide:
       - choices: 2-3 text options in Farsi.
       - choiceVisualPrompts: For each choice, provide a 5-word English visual description for an image generator (e.g., "a golden key glowing", "dark forest path").
    6. Always try to keep the story centered around the child's created characters.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: userAction ? `Child action/speech: ${userAction}. Continue the story.` : "Begin a new magical adventure with the characters provided.",
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          narration: { type: Type.STRING },
          activeCharacterId: { type: Type.STRING },
          isChoice: { type: Type.BOOLEAN },
          choices: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          choiceVisualPrompts: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          isInterruptionAllowed: { type: Type.BOOLEAN },
          emotion: { type: Type.STRING, enum: ['happy', 'scary', 'neutral', 'brave'] }
        },
        required: ["narration", "isChoice", "emotion"]
      }
    }
  });

  return JSON.parse(response.text || "{}") as StoryBeat;
};

export function encodeAudio(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
