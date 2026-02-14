
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Theme, TimeUnit, ChimeSettings } from './types';
import ProgressRing from './components/ProgressRing';
import { chimeService } from './services/chimeService';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);
  const [isActive, setIsActive] = useState(false);
  const [settings, setSettings] = useState<ChimeSettings>({
    interval: 5,
    unit: TimeUnit.MINUTES
  });
  
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [totalIntervalSeconds, setTotalIntervalSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  const calculateTotalSeconds = useCallback(() => {
    const val = Math.max(1, settings.interval);
    return settings.unit === TimeUnit.MINUTES 
      ? val * 60 
      : val * 3600;
  }, [settings.interval, settings.unit]);

  useEffect(() => {
    if (!isActive) {
      const total = calculateTotalSeconds();
      setTotalIntervalSeconds(total);
      setSecondsRemaining(total);
    }
  }, [settings, isActive, calculateTotalSeconds]);

  const handleChime = useCallback(async () => {
    await chimeService.playClassicChime();
  }, []);

  useEffect(() => {
    if (isActive) {
      const total = calculateTotalSeconds();
      setTotalIntervalSeconds(total);
      
      timerRef.current = window.setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            handleChime();
            return total;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, handleChime, calculateTotalSeconds]);

  const toggleTheme = () => setTheme(prev => prev === Theme.LIGHT ? Theme.DARK : Theme.LIGHT);
  const toggleTimer = () => setIsActive(prev => !prev);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  const progress = totalIntervalSeconds > 0 
    ? (totalIntervalSeconds - secondsRemaining) / totalIntervalSeconds 
    : 0;

  return (
    <div className={`min-h-screen w-full fluid-bg flex flex-col items-center justify-center p-4 transition-colors duration-700 ${
      theme === Theme.DARK ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-900'
    }`}>
      
      {/* Theme Toggle */}
      <button 
        onClick={toggleTheme}
        className={`absolute top-4 right-4 p-3 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 z-10 ${
          theme === Theme.DARK ? 'bg-zinc-800 text-yellow-400' : 'bg-white shadow-lg text-zinc-500'
        }`}
        aria-label="Toggle Theme"
      >
        {theme === Theme.DARK ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.95 16.95l.707.707M7.636 7.636l.707.707M12 8a4 4 0 110 8 4 4 0 010-8z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      <div className="w-full max-w-sm flex flex-col items-center gap-6 md:gap-8">
        <div className="text-center">
          <h1 className="text-2xl font-light tracking-tight">Zen Chime</h1>
          <p className="text-[10px] opacity-30 font-bold tracking-[0.4em] uppercase">Interval Cycle</p>
        </div>

        {/* Status Ring */}
        <div className="relative flex items-center justify-center scale-90 md:scale-100">
          <ProgressRing 
            progress={isActive ? progress : 0} 
            color={theme === Theme.DARK ? '#38bdf8' : '#0ea5e9'} 
            theme={theme}
            size={220}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            {isActive ? (
              <>
                <span className="text-3xl font-extralight tabular-nums tracking-tight">
                  {formatTime(secondsRemaining)}
                </span>
                <span className="text-[10px] mt-1 opacity-40 uppercase tracking-widest font-bold">Next Chime</span>
              </>
            ) : (
              <>
                <span className="text-xl font-light opacity-50">Inactive</span>
                <span className="text-[9px] mt-1 opacity-30 uppercase tracking-widest font-bold">Configure below</span>
              </>
            )}
          </div>
        </div>

        {/* Controls Card */}
        <div className={`w-full p-6 rounded-[2rem] space-y-6 transition-all duration-500 ${
          theme === Theme.DARK ? 'bg-zinc-900/40 border border-zinc-800' : 'bg-white shadow-xl shadow-zinc-200/40'
        }`}>
          {/* Numeric Input */}
          <div className="space-y-3">
            <label className="text-[10px] uppercase tracking-widest opacity-40 font-bold block text-center">Repeat Every</label>
            <div className="flex flex-col gap-3">
              <input 
                type="number"
                min="1"
                placeholder="1"
                value={settings.interval || ''}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setSettings(s => ({ ...s, interval: isNaN(val) ? 0 : val }));
                }}
                disabled={isActive}
                className={`w-full text-3xl font-light py-3 px-4 rounded-xl text-center outline-none transition-all ${
                  theme === Theme.DARK 
                    ? 'bg-zinc-800/50 focus:bg-zinc-800 text-white border-transparent focus:border-sky-500/30 border' 
                    : 'bg-zinc-50 focus:bg-white text-zinc-900 border-zinc-100 focus:border-sky-200 border'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              />
              
              {/* Unit Selector */}
              <div className={`flex p-1 rounded-xl ${theme === Theme.DARK ? 'bg-zinc-800/50' : 'bg-zinc-100'}`}>
                {[TimeUnit.MINUTES, TimeUnit.HOURS].map((u) => (
                  <button
                    key={u}
                    disabled={isActive}
                    onClick={() => setSettings(s => ({ ...s, unit: u }))}
                    className={`flex-1 py-2 text-[10px] uppercase tracking-wider font-bold rounded-lg transition-all ${
                      settings.unit === u 
                        ? (theme === Theme.DARK ? 'bg-zinc-700 text-white shadow-sm' : 'bg-white text-zinc-900 shadow-sm')
                        : 'opacity-40 hover:opacity-60'
                    } disabled:opacity-20`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={toggleTimer}
            className={`w-full py-4 rounded-xl text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center gap-3 ${
              isActive 
                ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/15 border border-rose-500/20' 
                : 'bg-sky-500 text-white shadow-lg shadow-sky-500/20 hover:bg-sky-400'
            }`}
          >
            {isActive ? (
              <>
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Stop Repeating
              </>
            ) : (
              'Start Chime Cycle'
            )}
          </button>
        </div>

        <p className="text-[9px] opacity-20 text-center uppercase tracking-widest leading-relaxed max-w-[200px]">
          Plays a gentle zen chime automatically at your set interval.
        </p>
      </div>
    </div>
  );
};

export default App;
