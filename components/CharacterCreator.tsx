
import React, { useState } from 'react';
import { Character } from '../types';
import { generateIllustration } from '../services/geminiService';

interface Props {
  onComplete: (characters: Character[]) => void;
}

const CharacterCreator: React.FC<Props> = ({ onComplete }) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name || !desc) return;
    setLoading(true);
    try {
      const imageUrl = await generateIllustration(desc, "A vibrant, magical child-friendly 3D character illustration");
      const newChar: Character = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        description: desc,
        imageUrl,
        personality: `A friendly character named ${name} who is ${desc}`
      };
      setCharacters([...characters, newChar]);
      setName('');
      setDesc('');
    } catch (err) {
      console.error(err);
      alert('خطا در تصویرگری شخصیت! دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white/90 backdrop-blur-md rounded-[3rem] shadow-2xl border-8 border-yellow-300">
      <h2 className="text-4xl font-bold text-indigo-800 mb-8 text-center drop-shadow-sm">بیا قهرمان‌های قصه‌مون رو نقاشی کنیم! 🎨</h2>
      
      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="bg-indigo-50 p-6 rounded-3xl border-2 border-indigo-100">
            <label className="block text-xl font-bold text-indigo-900 mb-3">اسم قهرمان چیه؟</label>
            <input 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full p-4 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 outline-none text-2xl shadow-inner"
              placeholder="مثلا: فیل پرنده"
            />
          </div>
          <div className="bg-purple-50 p-6 rounded-3xl border-2 border-purple-100">
            <label className="block text-xl font-bold text-purple-900 mb-3">چه ویژگی‌های جادویی داره؟</label>
            <textarea 
              value={desc} 
              onChange={(e) => setDesc(e.target.value)}
              className="w-full p-4 rounded-2xl border-2 border-purple-200 focus:border-purple-500 outline-none text-xl h-36 shadow-inner"
              placeholder="مثلا: یک فیل آبی کوچک که گوش‌هایش بال هستند و با خرطومش حباب‌های آرزو درست می‌کند..."
            />
          </div>
          <button 
            disabled={loading}
            onClick={handleAdd}
            className="w-full py-5 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-700 hover:to-indigo-900 text-white text-2xl font-bold rounded-3xl transition-all shadow-xl active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                در حال جادوگری... 🪄
              </span>
            ) : 'تصویرگری قهرمان ✨'}
          </button>
        </div>

        <div className="flex flex-col bg-amber-50 p-6 rounded-[2.5rem] border-2 border-amber-100">
          <h3 className="text-2xl font-bold text-amber-900 mb-6 text-center">آلبوم قهرمان‌ها:</h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {characters.map(char => (
              <div key={char.id} className="relative group animate-in zoom-in">
                <img src={char.imageUrl} alt={char.name} className="w-full aspect-square object-cover rounded-[2rem] border-4 border-white shadow-lg" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem] flex items-end justify-center pb-2">
                   <p className="text-white font-bold drop-shadow-md">{char.name}</p>
                </div>
              </div>
            ))}
            {characters.length < 3 && !loading && (
              <div className="w-full aspect-square border-4 border-dashed border-amber-300 rounded-[2rem] flex items-center justify-center text-amber-500 text-center p-4">
                جای یک قهرمان دیگه اینجا خالیه!
              </div>
            )}
          </div>
          
          {characters.length > 0 && (
            <button 
              onClick={() => onComplete(characters)}
              className="mt-auto py-5 bg-green-500 hover:bg-green-600 text-white text-2xl font-bold rounded-3xl shadow-2xl animate-bounce"
            >
              همه آماده‌ان؟ بزن بریم! 🚀
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CharacterCreator;
