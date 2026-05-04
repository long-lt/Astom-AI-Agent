import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { InputSection } from './components/InputSection';
import { Pipeline } from './components/Pipeline';
import { Timeline } from './components/Timeline';
import { GeneratedFiles } from './components/GeneratedFiles';
import { DiffViewer } from './components/DiffViewer';
import { SystemLogs } from './components/SystemLogs';
import { AgentChat } from './components/AgentChat';
import { PipelineProvider, usePipeline } from './context/PipelineContext';

function AppContent() {
  const {
    currentState,
    progress,
    logs,
    timelineEvents,
    generatedFiles,
    chatMessages,
    isPaused,
    projects,
    currentProjectId,
    appName,
    setAppName,
    description,
    setDescription,
    startPipeline,
    loadProject,
    pausePipeline,
    stopPipeline,
    sendChatMessage
  } = usePipeline();

  const [selectedFile, setSelectedFile] = useState(null);

  // Remove auto-load latest project on initial load to prevent UI reset issues
  // The user should explicitly select from the sidebar or click '+'

  const handleStart = () => {
    startPipeline(appName, description);
  };

  return (
    <div className="flex bg-background min-h-screen text-foreground font-sans">
      <Sidebar />

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <TopBar
          currentState={currentState}
          isPaused={isPaused}
          onPause={pausePipeline}
          onStart={handleStart}
          onStop={stopPipeline}
        />

        <main className="p-6 flex-1 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
          <InputSection
            currentState={currentState}
            appName={appName}
            description={description}
            onAppNameChange={setAppName}
            onDescriptionChange={setDescription}
          />

          <Pipeline
            currentState={currentState}
            progress={progress}
          />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[500px]">
            {/* Left Column - Timeline & Files */}
            <div className="col-span-1 flex flex-col gap-6">
              <div className="h-[300px] shrink-0 border rounded-lg bg-card overflow-hidden shadow-sm flex flex-col">
                <Timeline events={timelineEvents} />
              </div>
              <div className="flex-1 border rounded-lg bg-card overflow-hidden shadow-sm flex flex-col min-h-[300px]">
                <GeneratedFiles files={generatedFiles} selectedFileId={selectedFile?.id} onSelectFile={setSelectedFile} />
              </div>
            </div>

            {/* Middle Column - Logs & Diff Viewer */}
            <div className="col-span-2 flex flex-col gap-6">
              {/* System Logs (Fixed Height) */}
              <div className="h-[300px] shrink-0 border rounded-lg bg-card shadow-sm flex flex-col overflow-hidden">
                <SystemLogs logs={logs} />
              </div>

              {/* Diff Viewer */}
              <div className="flex-1 border rounded-lg bg-card shadow-sm flex flex-col overflow-hidden min-h-[500px]">
                {selectedFile ? (
                  <DiffViewer file={selectedFile} onClose={() => setSelectedFile(null)} />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground/60 w-full h-full min-h-[400px]">
                    <div className="w-16 h-16 mb-4 rounded-full bg-secondary flex items-center justify-center">
                      <svg className="w-8 h-8 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                    </div>
                    <p className="text-sm">Select a file from the left to view diffs</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Agent Chat */}
            <div className="col-span-1 flex flex-col">
              <div className="h-[800px] shrink-0 rounded-lg bg-card shadow-sm flex flex-col overflow-hidden border">
                <AgentChat messages={chatMessages} onSendMessage={(sender, text) => sendChatMessage(text)} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <PipelineProvider>
      <AppContent />
    </PipelineProvider>
  );
}

export default App;
