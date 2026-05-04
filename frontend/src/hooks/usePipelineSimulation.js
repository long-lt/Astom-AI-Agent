import { useState, useCallback, useRef, useEffect } from 'react';

export function usePipelineSimulation() {
  const [currentState, setCurrentState] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [chatMessages, setChatMessages] = useState([
    { id: 'msg0', sender: 'System', text: 'Chat system initialized. Real-time connection ready.', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [isPaused, setIsPaused] = useState(false);
  const socketRef = useRef(null);

  // Initialize WebSocket connection
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8000/ws/pipeline');
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const { type, payload } = data;

      switch (type) {
        case 'STATE_CHANGED':
          setCurrentState(payload);
          break;
        case 'PROGRESS_UPDATE':
          setProgress(payload);
          break;
        case 'LOG_EMITTED':
          setLogs(prev => [...prev, payload]);
          break;
        case 'CHAT_MESSAGE':
          setChatMessages(prev => [...prev, {
            id: Date.now().toString(),
            ...payload,
            timestamp: new Date().toLocaleTimeString()
          }]);
          break;
        case 'TIMELINE_EVENT':
          setTimelineEvents(prev => [...prev, payload]);
          break;
        case 'FILE_UPDATED':
          setGeneratedFiles(prev => {
            // Simple logic to add/update top-level files for now
            const exists = prev.find(f => f.path === payload.path);
            if (exists) {
              return prev.map(f => f.path === payload.path ? { ...f, ...payload } : f);
            }
            return [...prev, payload];
          });
          break;
        default:
          console.log('Unknown event type:', type);
      }
    };

    socket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      socket.close();
    };
  }, []);

  const startPipeline = useCallback(async (appName, description) => {
    try {
      // Reset local state before starting real pipeline
      setCurrentState('idle');
      setProgress(0);
      setLogs([]);
      setTimelineEvents([]);
      setGeneratedFiles([]);
      setChatMessages(prev => [prev[0]]); // Keep system init message

      const response = await fetch('http://localhost:8000/api/pipeline/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          app_name: appName || "My Flutter App", 
          description: description || "Project started from UI" 
        })
      });
      
      if (!response.ok) throw new Error('Failed to start pipeline');
      
      setIsPaused(false);
    } catch (error) {
      console.error('Error starting pipeline:', error);
      setLogs(prev => [...prev, `[Error] ${error.message}`]);
    }
  }, []);

  const pausePipeline = useCallback(() => {
    setIsPaused(true);
    // Note: Actual PAUSE logic would require a Backend endpoint to pause the asyncio loop
  }, []);

  const stopPipeline = useCallback(() => {
    setCurrentState('idle');
    setProgress(0);
    setIsPaused(false);
    // Note: Actual STOP logic would require a Backend endpoint to cancel the task
  }, []);

  const sendChatMessage = useCallback((sender, text) => {
    // Local echo for user messages
    setChatMessages(prev => [...prev, {
      id: Date.now().toString(),
      sender: sender || 'User',
      text,
      timestamp: new Date().toLocaleTimeString()
    }]);
    
    // In a real app, we would send this to the Backend via WebSocket or POST
  }, []);

  return {
    currentState,
    progress,
    logs,
    timelineEvents,
    generatedFiles,
    chatMessages,
    isPaused,
    startPipeline,
    pausePipeline,
    stopPipeline,
    sendChatMessage
  };
}
