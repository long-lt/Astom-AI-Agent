import { useState, useEffect } from 'react';
import { Pause, Square, Play, Moon, Sun } from 'lucide-react';

export function TopBar({ currentState, isPaused, onPause, onStart, onStop }) {
  const isRunning = currentState !== 'idle' && currentState !== 'completed';
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const [showStopMenu, setShowStopMenu] = useState(false);

  // Button config mapping
  const getButtonConfig = () => {
    if (currentState === 'idle' || currentState === 'completed') {
      return { 
        label: currentState === 'completed' ? 'New Build' : 'Start Build', 
        icon: <Play className="w-4 h-4 fill-current" />, 
        color: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20',
        action: onStart 
      };
    }
    if (isPaused) {
      return { 
        label: 'Resume', 
        icon: <Play className="w-4 h-4 fill-current" />, 
        color: 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20',
        action: onStart 
      };
    }
    return { 
      label: 'Pause', 
      icon: <Pause className="w-4 h-4 fill-current" />, 
      color: 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20',
      action: onPause 
    };
  };

  const config = getButtonConfig();

  return (
    <div className="h-16 border-b bg-gradient-to-r from-primary/5 via-card to-card flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm backdrop-blur-md">
      <div>
        <h1 className="text-xl font-bold m-0 p-0 text-foreground">Toot AI Agent</h1>
        <p className="text-xs text-muted-foreground m-0 p-0">AI-powered Flutter App Builder</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-1.5 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Unified Action Button */}
        <div className="flex items-center relative">
           <div className="flex items-stretch shadow-lg rounded-lg overflow-hidden border border-white/10">
              <button
                onClick={config.action}
                className={`flex items-center gap-2 px-6 py-2 text-white text-sm font-bold transition-all ${config.color}`}
              >
                {config.icon}
                {config.label}
              </button>
              
              {isRunning && (
                <button
                  onClick={() => setShowStopMenu(!showStopMenu)}
                  className={`px-2 flex items-center justify-center border-l border-white/20 text-white transition-all ${config.color}`}
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              )}
           </div>

           {/* Hidden Stop Confirmation if needed or just execute */}
           {showStopMenu && (
             <div className="absolute top-full right-0 mt-2 w-40 bg-card border rounded-lg shadow-xl p-1 z-50 animate-in fade-in zoom-in duration-200">
               <button
                 onClick={() => { onStop(); setShowStopMenu(false); }}
                 className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors font-semibold"
               >
                 <Square className="w-3.5 h-3.5 fill-current" />
                 Stop Pipeline
               </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
