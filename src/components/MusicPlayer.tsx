import { Play, Pause, SkipForward, SkipBack, Disc3 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';

const TRACKS = [
  {
    id: 1,
    title: "Cybernetic Pulse",
    artist: "AI Generator Alpha",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    seed: "cybernetic"
  },
  {
    id: 2,
    title: "Neon Dreams",
    artist: "AI Generator Beta",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    seed: "neon"
  },
  {
    id: 3,
    title: "Synthwave Rider",
    artist: "AI Generator Gamma",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    seed: "synthwave"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  return (
    <div id="music-player-widget" className="flex flex-col w-full bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-4 sm:p-6 shadow-xl h-full">
      <audio
        id="audio-element"
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <div id="now-playing-art" className="w-full aspect-square bg-zinc-950 rounded-xl mb-6 relative overflow-hidden shadow-lg border border-zinc-800">
        <img 
          src={`https://picsum.photos/seed/${currentTrack.seed}/400/400`} 
          alt={currentTrack.title}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-10000 ${isPlaying ? 'scale-110' : 'scale-100'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-80" />
        
        {/* Playing Indicator */}
        {isPlaying && (
          <div className="absolute top-4 right-4 flex items-end gap-1 h-4">
            {[...Array(4)].map((_, i) => (
              <motion.div 
                key={i}
                animate={{ height: ['20%', '100%', '20%'] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                className="w-1 bg-emerald-500 rounded-t-sm"
              />
            ))}
          </div>
        )}
      </div>

      <div id="track-info" className="mb-6 text-center">
        <h2 className="font-display text-xl text-zinc-100 font-bold truncate">{currentTrack.title}</h2>
        <p className="font-sans text-sm text-zinc-400 truncate mt-1">{currentTrack.artist}</p>
      </div>

      <div id="progress-container" className="w-full h-1.5 bg-zinc-800 rounded-full mb-6 overflow-hidden">
        <motion.div 
          id="progress-fill"
          className="h-full bg-emerald-500"
          style={{ width: `${progress}%` }}
          layout
        />
      </div>

      <div id="player-controls" className="flex gap-6 items-center justify-center mb-8">
        <button 
          id="btn-prev-track"
          onClick={handlePrev}
          className="text-zinc-400 hover:text-zinc-100 transition-colors p-2"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        
        <button 
          id="btn-play-pause"
          onClick={handlePlayPause}
          className="w-14 h-14 rounded-full bg-zinc-100 text-zinc-950 flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
        >
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
        </button>

        <button 
          id="btn-next-track"
          onClick={handleNext}
          className="text-zinc-400 hover:text-zinc-100 transition-colors p-2"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>
      
      {/* Playlist Queue */}
      <div id="playlist-queue" className="w-full mt-auto">
        <div className="flex items-center gap-2 mb-4 px-1">
          <Disc3 className="w-4 h-4 text-zinc-500" />
          <h3 className="font-mono text-[10px] uppercase text-zinc-500 tracking-widest">Queue</h3>
        </div>
        <div className="flex flex-col gap-2">
          {TRACKS.map((track, idx) => (
            <button 
              id={`btn-track-${track.id}`}
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
              className={`flex items-center gap-3 p-2.5 rounded-lg w-full text-left transition-colors ${
                currentTrackIndex === idx 
                  ? 'bg-zinc-800/80 border border-zinc-700' 
                  : 'hover:bg-zinc-800/40 border border-transparent'
              }`}
            >
              <span className="font-mono text-[10px] text-zinc-500 w-4">{idx + 1}</span>
              <div className="flex-1 overflow-hidden">
                <span className={`text-sm font-medium block truncate ${currentTrackIndex === idx ? 'text-emerald-400' : 'text-zinc-200'}`}>
                  {track.title}
                </span>
                <span className="text-xs text-zinc-500 truncate block">{track.artist}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
