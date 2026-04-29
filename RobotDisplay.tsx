import React from 'react';
import { motion } from 'motion/react';

interface RobotDisplayProps {
  mood: string;
  isSpeaking: boolean;
}

export const RobotDisplay: React.FC<RobotDisplayProps> = ({ mood, isSpeaking }) => {
  // Animating based on mood
  const antennaVariants = {
    happy: {
      rotate: [0, 45, -45, 0],
      transition: { repeat: Infinity, duration: 1, ease: "easeInOut" }
    },
    sad: {
      rotate: -90,
      transition: { duration: 2 }
    },
    stressed: {
      rotate: [0, 10, -10, 0],
      transition: { repeat: Infinity, duration: 0.1 }
    },
    neutral: {
      rotate: 0,
      transition: { duration: 1 }
    }
  };

  const headVariants = {
    happy: {
      y: [0, -10, 0],
      transition: { repeat: Infinity, duration: 1.5 }
    },
    sad: {
      y: 10,
      rotate: 5,
      transition: { duration: 2 }
    },
    stressed: {
      x: [0, 2, -2, 0],
      transition: { repeat: Infinity, duration: 0.05 }
    },
    neutral: {
      x: 0, y: 0, rotate: 0
    }
  };

  return (
    <div id="robot-display" className="relative w-full h-64 flex items-center justify-center">
      {/* Background Glow */}
      <motion.div 
        animate={{
          scale: [1, 1.1, 1],
          opacity: isSpeaking ? 0.4 : 0.2
        }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute w-48 h-48 bg-zinc-400/20 blur-3xl rounded-full"
      />

      {/* Robot Head Structure */}
      <motion.div 
        variants={headVariants}
        animate={mood}
        className="relative flex flex-col items-center"
      >
        {/* Antennas */}
        <div className="flex gap-16 mb-[-10px]">
          <motion.div 
            variants={antennaVariants}
            animate={mood}
            style={{ originX: 0.5, originY: 1 }}
            className="w-1.5 h-12 bg-zinc-400 rounded-full"
          />
          <motion.div 
            variants={antennaVariants}
            animate={mood}
            style={{ originX: 0.5, originY: 1 }}
            className="w-1.5 h-12 bg-zinc-400 rounded-full"
          />
        </div>

        {/* Head Base */}
        <div className="w-32 h-32 bg-zinc-200 rounded-3xl border-4 border-zinc-400 relative overflow-hidden shadow-2xl">
          {/* Eyes Panel */}
          <div className="absolute top-8 left-0 right-0 h-12 bg-zinc-900 mx-4 rounded-lg flex justify-around items-center px-4">
            <motion.div 
              animate={{
                scaleY: mood === 'sad' ? 0.2 : [1, 1, 0.1, 1],
                scaleX: mood === 'stressed' ? 1.5 : 1
              }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="w-3 h-3 bg-zinc-400 rounded-full shadow-[0_0_8px_white]"
            />
            <motion.div 
              animate={{
                scaleY: mood === 'sad' ? 0.2 : [1, 1, 0.1, 1],
                scaleX: mood === 'stressed' ? 1.5 : 1
              }}
              transition={{ repeat: Infinity, duration: 4, delay: 0.1 }}
              className="w-3 h-3 bg-zinc-400 rounded-full shadow-[0_0_8px_white]"
            />
          </div>

          {/* Speaker / Mouth Panel */}
          <motion.div 
            animate={{
              height: isSpeaking ? [2, 8, 2] : 2,
              opacity: isSpeaking ? 1 : 0.4
            }}
            transition={{ repeat: Infinity, duration: 0.2 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 bg-zinc-900 rounded-full"
          />
        </div>
        
        {/* Neck */}
        <div className="w-8 h-8 bg-zinc-300 border-x-2 border-zinc-400 -mt-1" />
      </motion.div>
    </div>
  );
};
