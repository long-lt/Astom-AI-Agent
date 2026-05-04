import { motion } from 'framer-motion';
import { Check, Loader2, AlertCircle } from 'lucide-react';
import { usePipeline } from '../context/PipelineContext';

const steps = [
  { id: 'planning', label: '1. Planning', agent: 'Gia Các Lượng' },
  { id: 'task_creation', label: '2. Task Creation', agent: 'Tuân Úc' },
  { id: 'developing', label: '3. Development', agent: 'Quan Vũ' },
  { id: 'reviewing', label: '4. Review', agent: 'Tư Mã Ý' },
];

export function Pipeline({ currentState, progress }) {
  const { agentModels, updateAgentModel, availableModels } = usePipeline();
  const isRunning = currentState !== 'idle' && currentState !== 'completed';

  const getStepStatus = (stepId, index) => {
    if (currentState === 'completed') return 'done';
    if (currentState === 'idle') return 'idle';

    // Ordered states mapping
    const stateOrder = ['idle', 'planning', 'task_creation', 'developing', 'reviewing', 'bug_detected', 'fixing', 'completed'];
    const currentIdx = stateOrder.indexOf(currentState === 'bug_detected' ? 'reviewing' : currentState);
    const stepIdx = stateOrder.indexOf(stepId);

    if (currentIdx > stepIdx) return 'done';
    if (currentIdx === stepIdx) {
      if (stepId === 'reviewing' && currentState === 'bug_detected') return 'error';
      return 'active';
    }
    return 'idle';
  };

  const isLooping = currentState === 'bug_detected';

  return (
    <div className="bg-card border rounded-lg p-6 shadow-sm mb-6 relative overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-foreground">Pipeline Status</h2>
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium">{progress}%</div>
          <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      <div className="relative flex justify-between items-center z-10 pt-4 pb-8 px-4">
        {/* Connecting Lines */}
        <div className="absolute top-[42px] left-[10%] right-[10%] h-0.5 bg-border -z-10" />

        {steps.map((step, index) => {
          const status = getStepStatus(step.id, index);
          
          let position = '0% 0%';
          if (step.agent === 'Gia Các Lượng') position = '0% 0%';
          if (step.agent === 'Tuân Úc') position = '100% 0%';
          if (step.agent === 'Quan Vũ') position = '0% 100%';
          if (step.agent === 'Tư Mã Ý') position = '100% 100%';

          return (
            <div key={step.id} className="flex flex-col items-center relative gap-3">
              <motion.div
                className={`relative w-16 h-16 rounded-full flex items-center justify-center p-0.5 border-2 bg-card ${status === 'done' ? 'border-green-500' :
                    status === 'error' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                      status === 'active' ? 'border-primary shadow-[0_0_15px_rgba(37,99,235,0.4)]' :
                        'border-border opacity-50'
                  } transition-all duration-300`}
                animate={status === 'active' ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <div 
                  className={`w-full h-full rounded-full bg-white ${status === 'idle' ? 'grayscale' : ''}`}
                  style={{
                    backgroundImage: `url('/agents.png')`,
                    backgroundSize: '200% 200%',
                    backgroundPosition: position,
                    backgroundRepeat: 'no-repeat'
                  }}
                  title={step.agent}
                />
                
                {/* Status Badge */}
                {status !== 'idle' && (
                  <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-card ${
                    status === 'done' ? 'bg-green-500 text-white' :
                    status === 'error' ? 'bg-red-500 text-white' :
                    'bg-primary text-white'
                  }`}>
                    {status === 'done' && <Check className="w-3.5 h-3.5" />}
                    {status === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
                    {status === 'active' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  </div>
                )}
              </motion.div>

              <div className="text-center bg-card/80 backdrop-blur-sm px-2 rounded-md w-full max-w-[140px]">
                <div className="text-sm font-bold text-foreground truncate">{step.agent}</div>
                <div className="text-[10px] text-muted-foreground mb-1">{step.label}</div>
                
                <select
                  className="w-full px-1.5 py-1 border rounded bg-background text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-50 transition-all cursor-pointer"
                  value={agentModels[step.id === 'task_creation' ? 'task' : (step.id === 'developing' ? 'coding' : (step.id === 'reviewing' ? 'review' : 'planning'))] || ''}
                  onChange={(e) => updateAgentModel(step.id === 'task_creation' ? 'task' : (step.id === 'developing' ? 'coding' : (step.id === 'reviewing' ? 'review' : 'planning')), e.target.value)}
                  disabled={isRunning}
                >
                  <option value="" disabled>Select Model</option>
                  {availableModels.map(m => (
                    <option key={`${m.provider}-${m.id}`} value={m.id}>
                      {m.provider === 'beeknoee' ? '🐝 ' : (m.provider === 'ollama' ? '🏠 ' : '☁️ ')}
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bug Detected Loop Visualization */}
      {isLooping && (
        <motion.div
          className="absolute left-[37%] right-[12%] bottom-[20px] h-[30px] border-b-2 border-l-2 border-r-2 border-dashed border-red-500 rounded-b-xl z-0"
          initial={{ opacity: 0, pathLength: 0 }}
          animate={{ opacity: 1, pathLength: 1 }}
        >
          <div className="absolute -left-2 -bottom-2 bg-card text-red-500 text-xs px-2 py-0.5 border border-red-200 rounded-full font-bold">Bug Detected!</div>
          <motion.div
            className="absolute -left-1.5 top-0 w-3 h-3 border-t-2 border-r-2 border-red-500 transform -rotate-45"
          />
        </motion.div>
      )}
    </div>
  );
}
