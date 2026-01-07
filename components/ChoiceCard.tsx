
import React, { useState, useEffect } from 'react';
import { generateIllustration } from '../services/geminiService';

interface ChoiceCardProps {
  text: string;
  visualPrompt: string;
  onClick: () => void;
}

const ChoiceCard: React.FC<ChoiceCardProps> = ({ text, visualPrompt, onClick }) => {
  const [img, setImg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchImg = async () => {
      try {
        // The service now handles the "No Text" instruction automatically
        const url = await generateIllustration(visualPrompt, "A simple, clean storybook icon illustration. No text.");
        if (mounted) setImg(url);
      } catch (err) {
        console.error("Failed to generate choice image", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchImg();
    return () => { mounted = false; };
  }, [visualPrompt]);

  return (
    <button 
      onClick={onClick}
      className="group flex flex-col items-center bg-white hover:bg-indigo-50 p-4 rounded-[2.5rem] border-4 border-indigo-100 hover:border-indigo-400 transition-all shadow-xl active:scale-95 w-48"
    >
      <div className="w-full aspect-square bg-indigo-50 rounded-3xl mb-4 overflow-hidden relative shadow-inner">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-indigo-300 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : img ? (
          <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-4xl">🌟</div>
        )}
      </div>
      <span className="text-xl font-black text-indigo-900 leading-tight text-center px-2">{text}</span>
    </button>
  );
};

export default ChoiceCard;
