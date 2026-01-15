
import React, { useState, useRef } from 'react';

interface MeditationCardProps {
  onSessionEnd?: (durationSeconds: number) => void;
}

export const MeditationCard: React.FC<MeditationCardProps> = ({ onSessionEnd }) => {
  const [status, setStatus] = useState<'idle' | 'running' | 'paused'>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const startTimeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  const updateTimer = () => {
    const now = Date.now();
    const delta = now - startTimeRef.current;
    setElapsedMs(prev => prev + delta);
    startTimeRef.current = now;
    rafRef.current = requestAnimationFrame(updateTimer);
  };

  const startTimer = () => {
    startTimeRef.current = Date.now();
    setStatus('running');
    rafRef.current = requestAnimationFrame(updateTimer);
  };

  const pauseTimer = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setStatus('paused');
  };

  const stopTimer = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    
    // Save logic: Round up to ensure even short sessions count (min 1 sec if > 0)
    const totalSeconds = Math.ceil(elapsedMs / 1000);
    if (totalSeconds > 0 && onSessionEnd) {
        onSessionEnd(totalSeconds);
    }

    // Reset
    setStatus('idle');
    setElapsedMs(0);
  };

  const handleDialClick = () => {
    if (status === 'idle') {
      startTimer();
    } else {
      stopTimer();
    }
  };

  const handlePauseResume = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent dial click
    if (status === 'running') {
        pauseTimer();
    } else if (status === 'paused') {
        startTimer();
    }
  };

  // Formatting
  const ms = elapsedMs % 1000;
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${Math.floor(ms / 10).toString().padStart(2, '0')}`;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center justify-center border border-gray-100 min-h-[350px]">
        <h3 className="text-lg font-bold text-text-primary mb-4">Meditation</h3>
        
        {/* The Dial */}
        <button 
          onClick={handleDialClick}
          className={`w-48 h-48 rounded-full bg-white border-4 shadow-lg flex flex-col items-center justify-center transition-all duration-300 relative overflow-hidden group ${status === 'running' ? 'border-primary scale-105' : 'border-primary-lighter hover:scale-105'}`}
        >
          {/* Ripple Effect / Pulse Background */}
          <div className={`absolute inset-0 bg-primary-lighter rounded-full transition-opacity duration-1000 ${status === 'running' ? 'opacity-20 animate-pulse' : 'opacity-0 group-hover:opacity-10'}`} />
          
          <img 
             src="https://raw.githubusercontent.com/yogeshchetanr-art/Kidneyplus_branding/965a9035236ba5c5d42c27ea14e0410dbca5c7f8/nephroplus_logo-removebg-preview.png" 
             alt="Start" 
             className="w-24 h-auto object-contain mb-2 z-10"
          />
          <span className={`font-bold text-sm tracking-widest z-10 ${status === 'idle' ? 'text-primary' : 'text-red-500'}`}>
            {status === 'idle' ? 'START' : 'STOP'}
          </span>
        </button>
        
        {/* Bottom Section */}
        <div className="mt-6 h-20 flex flex-col items-center justify-center w-full">
            {status === 'idle' ? (
                <div className="text-center">
                    <p className="text-xs text-text-secondary bg-gray-50 px-3 py-1 rounded-full">Target: 10 mins/day</p>
                    <p className="text-[10px] text-gray-400 mt-2">Press to start tracking</p>
                </div>
            ) : (
                <div className="flex flex-col items-center w-full animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="text-4xl font-mono font-bold text-primary tabular-nums tracking-wider mb-3">
                        {formattedTime}
                    </div>
                    <button 
                        onClick={handlePauseResume}
                        className="text-xs font-bold text-primary-dark hover:text-primary bg-primary-lighter px-6 py-2 rounded-full transition-colors uppercase tracking-wide"
                    >
                        {status === 'running' ? 'Pause' : 'Resume'}
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

// Export MeditationTimer as null or undefined to prevent import errors if lazy loaded, 
// but ideally unused imports should be removed from parent.
export const MeditationTimer = () => null;
