import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, History, Info, Terminal, Brain, MessageSquare, TrendingUp, LogIn, User } from 'lucide-react';
import { MoodInput } from './components/MoodInput';
import { RobotDisplay } from './components/RobotDisplay';
import { MoodHistory } from './components/MoodHistory';
import { robotController, Mood } from './services/robotController';
import { generateMoodResponse, analyzeMoodTrends } from './services/gemini';
import { auth, signInWithGoogle } from './services/firebase';
import { moodManager } from './services/moodManager';
import { voiceService } from './services/voiceService';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [currentMood, setCurrentMood] = useState<Mood>('neutral');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [response, setResponse] = useState<string>("");
  const [personality, setPersonality] = useState('supportive');
  const [logs, setLogs] = useState<any[]>([]);
  const [trend, setTrend] = useState<string | null>(null);
  const [robotState, setRobotState] = useState({ connected: false, isSimulated: true });

  useEffect(() => {
    // 1. Connect to robot
    const connectRobot = async () => {
      const state = await robotController.connect(import.meta.env.VITE_ROBOT_URL || 'simulation');
      setRobotState(state);
      await robotController.greet();
    };
    connectRobot();

    // 2. Track Auth state
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const history = await moodManager.getRecentMoods();
        setLogs(history);
        if (history.length >= 2) {
          const insight = await analyzeMoodTrends(history);
          setTrend(insight);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleMoodSelect = async (mood: Mood) => {
    if (!user) return;
    
    setCurrentMood(mood);
    setIsSpeaking(true);
    setResponse("Thinking...");

    // 1. Robot expresses mood
    await robotController.expressMood(mood);

    // 2. Generate AI response
    const aiResponse = await generateMoodResponse(mood, personality, logs);
    
    // 3. Update state and Speak
    setResponse(aiResponse);
    voiceService.speak(aiResponse, () => setIsSpeaking(false));

    // 4. Log the mood to Firestore
    await moodManager.saveMood(mood, aiResponse, personality);
    
    // 5. Update local logs and trend
    const updatedLogs = await moodManager.getRecentMoods();
    setLogs(updatedLogs);

    if (updatedLogs.length >= 2) {
      const insight = await analyzeMoodTrends(updatedLogs);
      setTrend(insight);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#151619] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[40px] p-12 max-w-md w-full text-center shadow-2xl relative overflow-hidden"
        >
          {/* Decorative Robot Parts */}
          <div className="absolute -top-12 -left-12 w-32 h-32 bg-zinc-100 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-zinc-100 rounded-full blur-2xl" />

          <div className="relative">
            <div className="w-20 h-20 bg-zinc-900 rounded-3xl mx-auto flex items-center justify-center mb-8 shadow-xl">
               <Brain className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-zinc-900 mb-4 tracking-tight">Reachy Mini Daily</h1>
            <p className="text-zinc-500 mb-10 leading-relaxed">
              Connect with your robotic companion and track your daily emotional journey.
            </p>
            <button
              onClick={signInWithGoogle}
              className="w-full py-4 px-6 bg-zinc-900 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all shadow-lg active:scale-95"
            >
              <LogIn size={20} />
              Sign in with Google
            </button>
            <div className="mt-8 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
              Secured by Google AI Studio
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E6E6E6] text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Recipe 3: Hardware / Specialist Tool Aesthetic */}
      <div className="max-w-6xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-screen">
        
        {/* Left Column - Main Interface (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Main Console Widget */}
          <div className="bg-[#151619] rounded-[40px] p-8 shadow-2xl flex-1 flex flex-col relative overflow-hidden">
            {/* Header info */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_theme(colors.emerald.500)]" />
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-[0.2em]">
                    System: {robotState.isSimulated ? 'Simulation' : 'Connected'}
                  </span>
                </div>
                <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />
                <div className="hidden sm:flex items-center gap-2">
                  <User size={10} className="text-white/20" />
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-[0.2em]">
                    {user.displayName?.split(' ')[0]}
                  </span>
                </div>
              </div>
              <div className="text-[10px] font-mono text-white/40 uppercase tracking-[0.2em]">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            {/* Robot Interaction Area */}
            <div className="flex-1 flex flex-col items-center justify-center py-12 relative">
              <RobotDisplay mood={currentMood} isSpeaking={isSpeaking} />
              
              <AnimatePresence mode="wait">
                {trend && !isSpeaking && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="absolute top-20 bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 rounded-full flex items-center gap-2 backdrop-blur-sm"
                  >
                    <TrendingUp size={12} className="text-emerald-400" />
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">{trend}</span>
                  </motion.div>
                )}

                {response && (
                  <motion.div
                    key={response}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-8 text-center max-w-md"
                  >
                    <div className="text-zinc-500 text-[10px] uppercase tracking-widest font-mono mb-2 flex items-center justify-center gap-2">
                       <MessageSquare size={12} /> Reachy
                    </div>
                    <p className="text-white text-xl font-medium leading-relaxed tracking-tight">
                      {response === "Thinking..." ? (
                        <span className="opacity-50 italic">Processing...</span>
                      ) : (
                        response
                      )}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Terminal Decorations */}
            <div className="absolute bottom-10 left-10 flex gap-4">
              <div className="w-12 h-1 bg-white/5 rounded-full" />
              <div className="w-4 h-1 bg-white/5 rounded-full" />
            </div>
            <button 
              onClick={() => auth.signOut()}
              className="absolute bottom-10 right-10 text-white/20 hover:text-white/40 transition-colors"
            >
               <Terminal size={16} />
            </button>
          </div>

          {/* Footer controls - Personality selection */}
          <div className="bg-white rounded-[24px] p-6 border border-zinc-200 flex flex-wrap gap-4 items-center justify-between shadow-sm">
            <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono uppercase tracking-wider">
              <Brain size={14} /> Personality:
            </div>
            <div className="flex bg-zinc-100 p-1 rounded-2xl">
              {['supportive', 'sarcastic', 'drill_sergeant'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPersonality(p)}
                  className={`
                    px-5 py-2.5 rounded-xl text-xs font-medium transition-all
                    ${personality === p ? 'bg-white text-zinc-900 shadow-xl scale-[1.02]' : 'text-zinc-500 hover:text-zinc-700'}
                  `}
                >
                  {p.replace('_', ' ').toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Controls & History (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Mood Input Panel */}
          <div className="bg-white rounded-[40px] p-8 border border-zinc-200 shadow-sm">
            <h2 className="text-zinc-900 font-bold mb-6 text-lg tracking-tight">
              How are you today?
            </h2>
            <MoodInput onSelectMood={handleMoodSelect} disabled={isSpeaking} />
          </div>

          {/* History Panel */}
          <div className="bg-white rounded-[40px] p-8 border border-zinc-200 shadow-sm flex-1 flex flex-col overflow-hidden">
             <MoodHistory logs={logs} />
          </div>

          {/* Attribution */}
          <div className="text-center py-2">
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
              Reachy Mini Core v1.0.4
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}

