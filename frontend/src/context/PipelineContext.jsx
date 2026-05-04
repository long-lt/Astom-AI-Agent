import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const PipelineContext = createContext();

export const usePipeline = () => useContext(PipelineContext);

export const PipelineProvider = ({ children }) => {
  const [currentState, setCurrentState] = useState('idle');
  const [currentAgent, setCurrentAgent] = useState("Gia Các Lượng");
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [chatMessages, setChatMessages] = useState([
    { id: 'msg0', sender: 'System', text: 'Welcome to Toot AI Agent.', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [isPaused, setIsPaused] = useState(false);
  const [projects, setProjects] = useState([]);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [availableModels, setAvailableModels] = useState([]);
  const [systemStats, setSystemStats] = useState({ cpu: 0, ram: { used: 0, total: 16, percent: 0 } });
  const socketRef = useRef(null);

  const fetchProjects = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/projects');
      const data = await response.json();
      setProjects(data.projects);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    }
  }, []);

  const fetchAvailableModels = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/models');
      const data = await response.json();
      setAvailableModels(data.models);
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }
  }, []);

  const fetchSystemStats = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/system/stats');
      if (response.ok) {
        const data = await response.json();
        setSystemStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch system stats:', error);
    }
  }, []);

  const loadProject = useCallback(async (id) => {
    try {
      setCurrentProjectId(id);
      const response = await fetch(`http://localhost:8000/api/projects/${id}`);
      if (!response.ok) throw new Error('Failed to load project details');
      const data = await response.json();

      setCurrentState(data.status === 'running' ? data.step : (data.status === 'completed' ? 'completed' : 'idle'));
      if (data.current_agent) setCurrentAgent(data.current_agent);
      setProgress(data.progress);
      setLogs(data.logs.map(l => l.message));
      setChatMessages(data.chat.map((c, i) => ({
        id: `hmsg-${i}`,
        sender: c.sender,
        text: c.text,
        timestamp: new Date(c.timestamp).toLocaleTimeString()
      })));
      setGeneratedFiles(data.files);
      setTimelineEvents([]);

      // Sync State
      setAppName(data.project_name || "");
      setDescription(data.project_description || "");
      if (data.agent_models) {
        setAgentModels(data.agent_models);
      }
    } catch (error) {
      console.error('Error loading project:', error);
    }
  }, []);

  useEffect(() => {
    fetchAvailableModels();
    fetchSystemStats();
    const interval = setInterval(fetchSystemStats, 12000);
    return () => clearInterval(interval);
  }, [fetchAvailableModels, fetchSystemStats]);

  useEffect(() => {
    let socket;
    let reconnectTimer;

    const connect = () => {
      const wsHost = window.location.hostname || 'localhost';
      socket = new WebSocket(`ws://${wsHost}:8000/ws/pipeline`);
      socketRef.current = socket;

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const { type, payload } = data;

        switch (type) {
          case 'HISTORY_UPDATED':
            fetchProjects();
            break;
          case 'STATE_CHANGED':
            setCurrentState(payload);
            break;
          case 'AGENT_CHANGED':
            setCurrentAgent(payload);
            break;
          case 'PROGRESS_UPDATE':
            setProgress(payload);
            break;
          case 'LOG_EMITTED':
            setLogs(prev => [...prev, payload]);
            break;
          case 'CHAT_MESSAGE':
            setChatMessages(prev => {
              // Deduplicate user's own message if it was sent optimistically
              // Check if a message with the same text from 'User' was added in the last 2 seconds
              if (payload.sender === 'User') {
                const alreadyExists = prev.some(m =>
                  m.sender === 'User' &&
                  m.text === payload.text &&
                  m.isOptimistic
                );
                if (alreadyExists) {
                  // Replace optimistic one or just keep it. We'll mark it as confirmed.
                  return prev.map(m =>
                    (m.sender === 'User' && m.text === payload.text && m.isOptimistic)
                      ? { ...m, isOptimistic: false, id: `msg-${Date.now()}` }
                      : m
                  );
                }
              }
              return [...prev, {
                id: Date.now().toString(),
                sender: payload.sender,
                text: payload.text,
                timestamp: new Date().toLocaleTimeString()
              }];
            });
            break;
          case 'TIMELINE_EVENT':
            setTimelineEvents(prev => [...prev, payload]);
            break;
          case 'FILE_UPDATED':
            setGeneratedFiles(prev => {
              const exists = prev.find(f => f.path === payload.path);
              if (exists) {
                return prev.map(f => f.path === payload.path ? { ...f, ...payload } : f);
              }
              return [...prev, payload];
            });
            break;
        }
      };

      socket.onclose = () => {
        console.log('WS Disconnected. Retrying in 10s...');
        reconnectTimer = setTimeout(connect, 10000);
      };

      socket.onerror = (err) => {
        console.error('WS Error:', err);
        socket.close();
      };
    };

    connect();
    fetchProjects();

    return () => {
      if (socket) socket.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [fetchProjects]);

  const startPipeline = async (appName, description, model) => {
    try {
      setLogs([]);
      setTimelineEvents([]);
      setGeneratedFiles([]);
      setChatMessages([{ id: 'msg-start', sender: 'System', text: 'Starting pipeline...', timestamp: new Date().toLocaleTimeString() }]);

      const response = await fetch('http://localhost:8000/api/pipeline/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app_name: appName,
          description,
          llm_preference: agentModels
        })
      });
      if (!response.ok) throw new Error('Start failed');
      const data = await response.json();
      setCurrentProjectId(data.id);
    } catch (error) {
      console.error(error);
    }
  };

  const sendChatMessage = (text) => {
    // 1. Optimistic Update (Show instantly in UI)
    const tempMsg = {
      id: `temp-${Date.now()}`,
      sender: 'User',
      text,
      timestamp: new Date().toLocaleTimeString(),
      isOptimistic: true // marker to potentially style differently (e.g. grayed out until confirmed)
    };
    setChatMessages(prev => [...prev, tempMsg]);

    // 2. Send to backend
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'USER_CHAT',
        payload: {
          text,
          project_id: currentProjectId
        }
      }));
    }
  };

  const pausePipeline = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'PAUSE_PIPELINE',
        payload: { project_id: currentProjectId }
      }));
    }
  };

  const stopPipeline = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'STOP_PIPELINE',
        payload: { project_id: currentProjectId }
      }));
    }
  };

  const [appName, setAppName] = useState("");
  const [description, setDescription] = useState("");
  const [agentModels, setAgentModels] = useState({
    planning: 'beeknoee:openai/gpt-oss-120b',
    task: 'beeknoee:claude-sonnet-4-6',
    coding: 'beeknoee:qwen-3-235b-a22b-instruct-2507',
    review: 'beeknoee:claude-haiku-4-5-20251001'
  });

  const updateAgentModel = async (agentId, modelId) => {
    const updatedModels = { ...agentModels, [agentId]: modelId };
    setAgentModels(updatedModels);

    // If a project is loaded, save models immediately to backend
    if (currentProjectId) {
      try {
        await fetch(`http://localhost:8000/api/projects/${currentProjectId}/models`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedModels)
        });
      } catch (error) {
        console.error('Failed to persist model update:', error);
      }
    }
  };

  const deleteProject = async (projectId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/projects/${projectId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Delete failed');

      if (projectId === currentProjectId) {
        resetPipeline();
      }
      fetchProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  const resetPipeline = () => {
    setCurrentProjectId(null);
    setCurrentState('idle');
    setCurrentAgent('Gia Các Lượng');
    setProgress(0);
    setLogs([]);
    setTimelineEvents([]);
    setGeneratedFiles([]);
    setChatMessages([{ id: 'msg0', sender: 'System', text: 'Ready for a new project.', timestamp: new Date().toLocaleTimeString() }]);
    setAppName("");
    setDescription("");
  };

  return (
    <PipelineContext.Provider value={{
      currentState, currentAgent, progress, logs, timelineEvents, generatedFiles, chatMessages, isPaused, projects, currentProjectId,
      appName, setAppName, description, setDescription, agentModels, updateAgentModel, availableModels, fetchAvailableModels,
      startPipeline, loadProject, setLogs, setChatMessages, sendChatMessage, resetPipeline, deleteProject,
      pausePipeline, stopPipeline, systemStats
    }}>
      {children}
    </PipelineContext.Provider>
  );
};
