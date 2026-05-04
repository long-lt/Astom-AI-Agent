import { Terminal } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function SystemLogs({ logs }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-[#0D1117] border border-gray-800 rounded-lg shadow-sm flex flex-col h-full overflow-hidden text-gray-300">
      <div className="p-3 border-b border-gray-800/60 bg-[#161B22] flex items-center justify-between">
        <h2 className="text-sm font-semibold flex items-center gap-2 text-gray-200">
          <Terminal className="w-4 h-4 text-green-400" /> System Logs (Real-time)
        </h2>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
        </div>
      </div>
      
      <div className="p-4 overflow-y-auto flex-1 font-mono leading-relaxed text-[13px] relative custom-scrollbar">
        {logs.length === 0 ? (
          <div className="text-gray-500 italic">Waiting for pipeline to start...</div>
        ) : (
          logs.map((log, i) => {
            // Apply some basic syntax highlighting to logs
            let logRender = log;
            const isError = log.includes('Bug detected');
            const isSuccess = log.includes('completed successfully');
            
            return (
              <div 
                key={i} 
                className={`mb-1 flex ${isError ? 'text-red-400' : isSuccess ? 'text-green-400' : 'text-gray-300'}`}
              >
                {/* Extract the time portion */}
                <span className="text-gray-500 mr-2 whitespace-nowrap">{log.split(' - ')[0]} - </span>
                
                {/* Extract the main message */}
                <span className="flex-1">
                  {log.includes('[System]') ? (
                    <span className="text-purple-400 mr-2 font-bold">[System]</span>
                  ) : log.match(/\[.*?\]/) ? (
                    <span className="text-blue-400 mr-2 font-bold">{log.match(/\[.*?\]/)?.[0]}</span>
                  ) : null}
                  {log.split(' - ').slice(1).join(' - ').replace(/\[.*?\]\s*/, '')}
                </span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
