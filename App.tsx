
import React, { useState } from 'react';
import { AppState, Character } from './types';
import CharacterCreator from './components/CharacterCreator';
import StoryBoard from './components/StoryBoard';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [characters, setCharacters] = useState<Character[]>([]);

  const startCreation = () => setAppState(AppState.CHARACTER_CREATION);
  
  const handleCharactersReady = (chars: Character[]) => {
    setCharacters(chars);
    setAppState(AppState.STORY_PLAYING);
  };

  return (
    <div className="min-h-screen py-8 px-4 flex flex-col items-center">
      <header className="mb-12 text-center">
        <h1 className="text-5xl md:text-7xl font-black text-indigo-600 drop-shadow-lg mb-2">قصه گوی جادویی</h1>
        <p className="text-xl text-indigo-800 font-medium">دنیایی که تو میسازی!</p>
      </header>

      <main className="w-full max-w-6xl">
        {appState === AppState.WELCOME && (
          <div className="text-center space-y-8 animate-in fade-in duration-1000">
            <div className="text-9xl mb-8">🧙‍♂️✨</div>
            <h2 className="text-4xl font-bold text-gray-800">آماده‌ای برای یک ماجراجویی؟</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              در این اپلیکیشن، تو اول شخصیت‌های قصه‌ت رو نقاشی می‌کنی، بعد باهاشون زندگی می‌کنی! 
              می‌تونی باهاشون حرف بزنی و مسیر قصه رو تغییر بدی.
            </p>
            <button 
              onClick={startCreation}
              className="px-12 py-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-3xl font-bold rounded-full shadow-2xl hover:scale-105 transition-transform active:scale-95"
            >
              بزن بریم! 🚀
            </button>
          </div>
        )}

        {appState === AppState.CHARACTER_CREATION && (
          <CharacterCreator onComplete={handleCharactersReady} />
        )}

        {appState === AppState.STORY_PLAYING && (
          <StoryBoard characters={characters} />
        )}
      </main>

      <footer className="mt-auto pt-12 pb-4 text-gray-500 text-sm">
        ساخته شده با ❤️ و هوش مصنوعی برای کودکان خلاق
      </footer>
    </div>
  );
};

export default App;
