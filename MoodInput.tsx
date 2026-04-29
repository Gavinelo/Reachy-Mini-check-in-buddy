import React from 'react';
import { motion } from 'motion/react';
import { Smile, Frown, Zap, User } from 'lucide-react';

interface MoodInputProps {
  onSelectMood: (mood: string) => void;
  disabled?: boolean;
}

const MOODS = [
  { id: 'happy', label: 'Happy', icon: Smile, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  { id: 'neutral', label: 'Neutral', icon: User, color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' },
  { id: 'sad', label: 'Sad', icon: Frown, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  { id: 'stressed', label: 'Stressed', icon: Zap, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
];

export const MoodInput: React.FC<MoodInputProps> = ({ onSelectMood, disabled }) => {
  return (
    <div id="mood-input-grid" className="grid grid-cols-2 gap-4">
      {MOODS.map((mood) => (
        <motion.button
          key={mood.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectMood(mood.id)}
          disabled={disabled}
          className={`
            flex flex-col items-center justify-center gap-3 p-6 
            rounded-2xl border transition-all duration-200
            ${mood.color}
            hover:shadow-lg hover:shadow-black/50
            disabled:opacity-50 disabled:grayscale
            cursor-pointer
          `}
        >
          <mood.icon size={32} />
          <span className="font-medium text-sm tracking-tight">{mood.label}</span>
        </motion.button>
      ))}
    </div>
  );
};
