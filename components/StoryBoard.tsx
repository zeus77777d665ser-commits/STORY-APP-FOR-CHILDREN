
import React, { useState, useEffect, useCallback } from 'react';
import { Character, StoryBeat } from '../types';
import { getNextStoryBeat, generateSceneImage } from '../services/geminiService';
import LiveInteraction from './LiveInteraction';
import ChoiceCard from './ChoiceCard';

interface Props {
  characters: Character[];
}

const StoryBoard: React.FC<Props> = ({ characters }) => {
  const [beat, setBeat] = useState<StoryBeat | null>(null);
  const [sceneUrl, setSceneUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sceneLoading, setSceneLoading] = useState(false);
  const [interactionActive, setInteractionActive] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const fetchBeat = useCallback(async (userAction?: string) => {
    setLoading(true);
    setSceneLoading(true);
    try {
      const nextBeat = await getNextStoryBeat(history, characters, userAction);
      setBeat(nextBeat);
      setHistory(prev => [...prev, { role: 'model', content: nextBeat.narration }]);

      // Generate context-aware scene image
      const activeChar = characters.find(c => c.id === nextBeat.activeCharacterId) || characters[0];
      const newSceneUrl = await generateSceneImage(nextBeat.narration, activeChar.description);
      setSceneUrl(newSceneUrl);
    } catch (err) {
      console.error("Story flow or scene generation error:", err);
    } finally {
      setLoading(false);
      setSceneLoading(false);
    }
  }, [history, characters]);

  useEffect(() => {
    fetchBeat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeChar = characters.find(c => c.id === beat?.activeCharacterId) || characters[0];

  const bgStyles = {
    happy: 'bg-yellow-50',
    scary: 'bg-purple-900',
    brave: 'bg-blue-100',
    neutral: 'bg-emerald-50'
  };

  const textColors = {
    happy: 'text-indigo-900',
    scary: 'text-white',
    brave: 'text-blue-900',
    neutral: 'text-gray-900'
  };

  if (loading && !beat) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xl font-medium text-indigo-700">در حال باز کردن کتاب جادویی... 📖</p>
      </div>
    );
  }

  return (
    <div className={`min-h-[85vh] p-4 md:p-8 rounded-[3rem] shadow-inner transition-colors duration-1000 ${bgStyles[beat?.emotion || 'neutral']}`}>
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        
        {/* Visual Scene Stage */}
        <div className="relative w-full aspect-video md:h-[450px] mb-8 flex justify-center items-center overflow-hidden rounded-[2.5rem] border-8 border-white shadow-2xl bg-white/50">
          {sceneUrl ? (
            <img 
              src={sceneUrl} 
              alt="Story scene" 
              className={`w-full h-full object-cover transition-opacity duration-1000 ${sceneLoading ? 'opacity-50' : 'opacity-100'}`} 
            />
          ) : (
            <div className="flex flex-col items-center animate-pulse">
               <div className="text-6xl mb-4">✨🎨</div>
               <p className="font-bold text-indigo-400">در حال تصویرگری صحنه...</p>
            </div>
          )}
          
          {/* Overlay Active Character Icon to maintain connection */}
          <div className="absolute bottom-4 right-4 flex items-center gap-3 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border-2 border-indigo-100 animate-in slide-in-from-right">
             <img src={activeChar.imageUrl} className="w-12 h-12 rounded-full border-2 border-indigo-500 object-cover" />
             <div>
                <p className="text-xs text-indigo-500 font-bold">اکنون در صحنه:</p>
                <p className="text-sm font-black text-indigo-900">{activeChar.name}</p>
             </div>
          </div>

          {sceneLoading && (
            <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] flex items-center justify-center">
               <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        {/* Narrative Box */}
        <div className="w-full bg-white/70 backdrop-blur-xl p-8 rounded-[3rem] border-2 border-white shadow-2xl text-center mb-8">
          <p className={`text-2xl md:text-4xl font-bold leading-relaxed mb-8 ${textColors[beat?.emotion || 'neutral']}`}>
            {beat?.narration}
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            {beat?.isChoice && beat.choices?.map((choice, i) => (
              <ChoiceCard 
                key={i}
                text={choice}
                visualPrompt={beat.choiceVisualPrompts?.[i] || choice}
                onClick={() => fetchBeat(choice)}
              />
            ))}

            {!beat?.isChoice && !loading && (
              <button 
                onClick={() => fetchBeat()}
                className="px-12 py-5 bg-green-500 hover:bg-green-600 text-white text-2xl font-bold rounded-3xl shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3"
              >
                <span>ادامه ماجراجویی... ✨</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </button>
            )}

            <button 
              onClick={() => setInteractionActive(true)}
              className="px-8 py-5 bg-pink-500 hover:bg-pink-600 text-white text-xl font-bold rounded-3xl shadow-xl animate-bounce flex items-center gap-2"
            >
              <span>گفتگو با {activeChar.name}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Characters Strip */}
        <div className="flex gap-4 mt-4 overflow-x-auto p-4 bg-white/30 rounded-full border border-white/50 backdrop-blur-sm">
           {characters.map(c => (
             <div key={c.id} className={`flex-shrink-0 transition-all duration-500 ${activeChar.id === c.id ? 'scale-125 opacity-100 ring-4 ring-indigo-400' : 'opacity-40 grayscale hover:grayscale-0'}`}>
                <img src={c.imageUrl} className="w-16 h-16 rounded-full border-2 border-white shadow-md object-cover" alt={c.name} title={c.name} />
             </div>
           ))}
        </div>
      </div>

      {interactionActive && (
        <LiveInteraction 
          character={activeChar} 
          onFinishInteraction={(said) => {
            setInteractionActive(false);
            fetchBeat(said);
          }} 
        />
      )}

      {(loading || sceneLoading) && !beat && (
        <div className="fixed bottom-10 right-10 flex items-center gap-4 bg-white/90 p-5 rounded-3xl shadow-2xl border-4 border-indigo-100 animate-in slide-in-from-right">
           <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
           <span className="font-bold text-indigo-700 text-lg">هوش مصنوعی در حال خلق رویا...</span>
        </div>
      )}
    </div>
  );
};

export default StoryBoard;
