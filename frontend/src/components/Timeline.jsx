import { Timer, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function Timeline({ events }) {
  return (
    <div className="bg-card border rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b bg-muted/20">
        <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground">
          <Clock className="w-4 h-4 text-primary" /> Activity Timeline
        </h2>
      </div>
      
      <div className="p-4 overflow-y-auto flex-1 bg-card relative">
        {events.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground mt-8">
            No pipeline activity yet.
          </div>
        ) : (
          <div className="relative border-l-2 border-muted ml-3 space-y-6 pb-4">
            <AnimatePresence>
              {events.map((event, i) => (
                <motion.div 
                  key={event.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative pl-6"
                >
                  <div className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full border-2 border-card ${event.action.includes('Found') || event.action.includes('Bug') ? 'bg-red-500' : 'bg-primary'}`} />
                  
                  <div className="bg-secondary/50 rounded-md p-3 border">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-primary">{event.agent}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Timer className="w-3 h-3" /> {event.duration}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{event.action}</p>
                    <span className="text-[10px] text-muted-foreground mt-1 block">{event.timestamp}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
