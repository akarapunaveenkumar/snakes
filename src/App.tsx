import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { motion } from 'motion/react';

export default function App() {
  return (
    <div id="app-root" className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col min-h-screen">
        <motion.header 
          id="app-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800/50"
        >
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-100">
              Neon<span className="text-emerald-500">Beats</span>
            </h1>
            <p className="font-mono text-xs text-zinc-500 uppercase tracking-widest mt-1">
              Interactive Audio-Visual Environment
            </p>
          </div>
          <div id="system-status" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-xs text-emerald-400 uppercase tracking-wider">System Online</span>
          </div>
        </motion.header>

        <main id="main-content" className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <motion.section 
            id="game-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-8 flex flex-col"
          >
            <SnakeGame />
          </motion.section>
          
          <motion.section 
            id="player-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-4 flex flex-col"
          >
            <MusicPlayer />
          </motion.section>
        </main>
      </div>
    </div>
  );
}
