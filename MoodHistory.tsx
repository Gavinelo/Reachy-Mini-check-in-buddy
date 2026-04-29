import React from 'react';
import { motion } from 'motion/react';
import { Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Log {
  id: string;
  date: any;
  mood: string;
  response: string;
  personality: string;
}

interface MoodHistoryProps {
  logs: Log[];
}

export const MoodHistory: React.FC<MoodHistoryProps> = ({ logs }) => {
  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'happy': return '😊';
      case 'sad': return '😢';
      case 'stressed': return '😫';
      case 'neutral': return '😐';
      default: return '❓';
    }
  };

  return (
    <div id="history-container" className="space-y-4">
      <div className="flex items-center gap-2 mb-6 text-zinc-400 uppercase text-[10px] tracking-wider font-mono">
        <Clock size={12} />
        Recent Logs
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {logs.map((log, index) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex items-start gap-4"
          >
            <div className="text-2xl">{getMoodIcon(log.mood)}</div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-zinc-500 font-mono">
                  {new Date(log.date?.toDate?.() || log.date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded border border-zinc-700 text-zinc-500 uppercase">
                  {log.personality}
                </span>
              </div>
              <p className="text-zinc-300 text-sm leading-relaxed italic">
                "{log.response}"
              </p>
            </div>
          </motion.div>
        ))}

        {logs.length === 0 && (
          <div className="text-center py-12 text-zinc-600 italic text-sm">
            No entries yet. Tell me how you feel!
          </div>
        )}
      </div>
    </div>
  );
};
