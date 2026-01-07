
import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage, Blob } from '@google/genai';
import { Character, StoryBeat } from '../types';
import { encodeAudio, decodeAudio, decodeAudioData } from '../services/geminiService';

interface Props {
  character: Character;
  onFinishInteraction: (userSaid: string) => void;
}

const LiveInteraction: React.FC<Props> = ({ character, onFinishInteraction }) => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [status, setStatus] = useState('در حال اتصال...');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const fullTranscriptRef = useRef('');

  useEffect(() => {
    const startSession = async () => {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
      
      const inCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inCtx;
      outputAudioContextRef.current = outCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('با صدای بلند با من حرف بزن! 🎤');
            setIsActive(true);
            
            const source = inCtx.createMediaStreamSource(stream);
            const scriptProcessor = inCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encodeAudio(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Audio Output
            const base64 = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64) {
              const outCtx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const buffer = await decodeAudioData(decodeAudio(base64), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outCtx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            // Handle Transcriptions
            if (msg.serverContent?.inputTranscription) {
              fullTranscriptRef.current += msg.serverContent.inputTranscription.text;
              setTranscription(fullTranscriptRef.current);
            }

            if (msg.serverContent?.turnComplete) {
              // We could decide to end after one turn or keep going
              console.log("Turn complete");
            }
          },
          onerror: (e) => console.error(e),
          onclose: () => setIsActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          systemInstruction: `You are the character ${character.name}. Personality: ${character.personality}. 
          Speak in Farsi (Persian). Keep it fun and short. 
          Encourage the child. If they talk about the story, react accordingly.`
        }
      });
      sessionRef.current = await sessionPromise;
    };

    startSession();

    return () => {
      sessionRef.current?.close();
      audioContextRef.current?.close();
      outputAudioContextRef.current?.close();
    };
  }, [character]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl p-8 max-w-lg w-full text-center space-y-6 animate-in fade-in zoom-in">
        <div className="relative inline-block">
          <img src={character.imageUrl} className="w-48 h-48 mx-auto rounded-full border-8 border-indigo-400 object-cover shadow-2xl" />
          <div className="absolute -bottom-2 -right-2 bg-red-500 text-white p-2 rounded-full animate-pulse">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
        </div>
        
        <h3 className="text-2xl font-bold text-gray-800">گفتگو با {character.name}</h3>
        <p className="text-indigo-600 font-medium">{status}</p>
        
        <div className="bg-gray-100 p-4 rounded-xl min-h-[60px] text-gray-700 italic">
          {transcription || "صدای تو اینجا ظاهر می‌شه..."}
        </div>

        <button 
          onClick={() => onFinishInteraction(fullTranscriptRef.current || "Child interacted.")}
          className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-2xl shadow-lg"
        >
          خداحافظ، بریم ادامه قصه 👋
        </button>
      </div>
    </div>
  );
};

export default LiveInteraction;
