import { Play, Activity } from 'lucide-react';
import { usePipeline } from '../context/PipelineContext';

export function InputSection({ currentState, appName, description, onAppNameChange, onDescriptionChange }) {
  const { startPipeline } = usePipeline();
  const isRunning = currentState !== 'idle' && currentState !== 'completed';

  return (
    <div className="bg-card border rounded-lg p-6 shadow-sm mb-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-foreground">Create / Edit Flutter App</h2>
        {/* Action Button moved to TopBar */}
        {isRunning && (
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold animate-pulse">
            <Activity className="w-3.5 h-3.5" />
            PIPELINE ACTIVE
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">App Name</label>
          <input
            type="text"
            placeholder="e.g. E-commerce App"
            className="w-full px-4 py-2.5 border rounded-lg bg-transparent text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 transition-all border-muted-foreground/20 hover:border-primary/50"
            disabled={isRunning}
            value={appName}
            onChange={(e) => onAppNameChange(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Detailed Description</label>
          <textarea
            placeholder="Describe your app's features, layout, and functionality in detail..."
            className="w-full px-4 py-3 border rounded-lg bg-transparent text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 transition-all border-muted-foreground/20 hover:border-primary/50 min-h-[150px] resize-y"
            disabled={isRunning}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
