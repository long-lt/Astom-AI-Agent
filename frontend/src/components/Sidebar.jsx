import { useState } from 'react';
import { Server, Activity, Play, Plus, Cpu, Settings, Folder, FolderOpen, ChevronRight, ChevronDown, AppWindow, Trash2, Users, ListTodo, Code, ShieldCheck, User } from 'lucide-react';
import { usePipeline } from '../context/PipelineContext';

export function Sidebar() {
  const [openFolders, setOpenFolders] = useState({ active: true, completed: true, archives: false });
  const { projects, loadProject, resetPipeline, deleteProject, systemStats, currentAgent } = usePipeline();
  const [selectedApp, setSelectedApp] = useState(null);

  const toggleFolder = (folderId) => {
    setOpenFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const handleProjectClick = (id) => {
    setSelectedApp(id);
    loadProject(id);
  };

  const handleNewApp = () => {
    setSelectedApp(null);
    resetPipeline();
  };

  const getStatusDot = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]';
      case 'running':
      case 'developing':
      case 'planning':
      case 'task_creation':
      case 'reviewing':
      case 'fixing':
        return 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]';
      case 'idle': return 'bg-gray-400';
      default: return 'bg-gray-500';
    }
  };

  const groupedProjects = {
    active: projects.filter(p => !['completed', 'idle'].includes(p.status)),
    completed: projects.filter(p => p.status === 'completed'),
    archives: projects.filter(p => p.status === 'idle')
  };

  const folders = [
    { id: 'active', name: 'Active Projects', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', list: groupedProjects.active },
    { id: 'completed', name: 'Completed', color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', list: groupedProjects.completed },
    { id: 'archives', name: 'Archives', color: 'text-gray-500', bg: 'bg-gray-50 dark:bg-gray-800/50', list: groupedProjects.archives },
  ];

  return (
    <div className="w-64 bg-card border-r flex flex-col h-screen fixed left-0 top-0 overflow-y-auto">
      <div className="p-4 border-b bg-gradient-to-r from-muted/50 to-transparent">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Server className="w-6 h-6 text-primary drop-shadow-sm" />
          Workspace
        </h2>
      </div>

      <div className="flex-1 p-3 flex flex-col gap-6">
        {/* App History (Folder Structure) */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4" /> App History
            </h3>
            <button 
              onClick={handleNewApp}
              className="p-1 bg-card border rounded-md hover:bg-secondary transition-colors text-foreground shadow-sm group"
              title="Create New App"
            >
              <Plus className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
            </button>
          </div>
          <div className="space-y-1">
            {folders.map((folder) => {
              const isOpen = openFolders[folder.id];
              return (
                <div key={folder.id} className="flex flex-col">
                  <div 
                    onClick={() => toggleFolder(folder.id)}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer hover:bg-secondary/80 transition-colors text-sm font-medium"
                  >
                    <div className="w-4 h-4 flex items-center justify-center text-muted-foreground shrink-0">
                      {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    </div>
                    {isOpen ? (
                      <FolderOpen className={`w-4 h-4 shrink-0 ${folder.color}`} />
                    ) : (
                      <Folder className={`w-4 h-4 shrink-0 ${folder.color}`} />
                    )}
                    <span className="truncate text-foreground/90 select-none">{folder.name}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground bg-secondary px-1.5 rounded-full">{folder.list.length}</span>
                  </div>

                  {isOpen && (
                    <div className="mt-1 flex flex-col gap-0.5 ml-3 pl-3 border-l border-border/60">
                      {folder.list.length === 0 ? (
                        <span className="text-[11px] text-muted-foreground/60 py-1 pl-2 italic">Empty</span>
                      ) : (
                        folder.list.map(app => {
                          const isSelected = selectedApp === app.id;
                          return (
                            <div 
                              key={app.id}
                              onClick={() => handleProjectClick(app.id)}
                              className={`group flex items-center justify-between px-2.5 py-1.5 rounded-md cursor-pointer text-sm transition-all duration-200 border border-transparent
                                ${isSelected 
                                  ? `${folder.bg} border-primary/20 shadow-sm` 
                                  : 'hover:bg-secondary/60 hover:border-border/50'
                                }
                              `}
                            >
                              <div className="flex items-center gap-2 overflow-hidden">
                                <AppWindow className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground/70'}`} />
                                <span className={`truncate ${isSelected ? 'font-semibold text-primary drop-shadow-sm' : 'text-foreground/80 group-hover:text-foreground'}`}>
                                  {app.project_name}
                                </span>
                              </div>
                              <span 
                                className={`w-2 h-2 rounded-full shrink-0 transition-transform ${getStatusDot(app.status)} ${isSelected ? 'scale-125' : ''}`} 
                                title={app.status}
                              />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Xóa dự án "${app.project_name}"?`)) {
                                    deleteProject(app.id);
                                  }
                                }}
                                className="ml-2 p-1 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-destructive/10"
                                title="Xóa dự án"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* System Monitor */}
        <div className="px-1 mt-2">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <Cpu className="w-4 h-4" /> System Monitor
          </h3>
          <div className="space-y-3 bg-secondary/30 p-3 rounded-lg border shadow-inner">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium">
                <span className="text-foreground/70">CPU</span>
                <span className="text-muted-foreground">{systemStats.cpu}%</span>
              </div>
              <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-1000" 
                  style={{ width: `${systemStats.cpu}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium">
                <span className="text-foreground/70">RAM</span>
                <span className="text-muted-foreground">
                  {systemStats.ram.used} / {systemStats.ram.total} GB
                </span>
              </div>
              <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${systemStats.ram.percent > 80 ? 'bg-red-500' : 'bg-orange-500'}`}
                  style={{ width: `${systemStats.ram.percent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Team Status */}
        <div className="px-1 mt-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" /> Team Status
          </h3>
          <div className="space-y-2 bg-secondary/10 p-2 rounded-lg border border-border/40">
            {[
              { name: 'Gia Các Lượng', role: 'Quân Sư', icon: <Users className="w-3.5 h-3.5" />, color: 'text-blue-500' },
              { name: 'Tuân Úc', role: 'Hậu Cần', icon: <ListTodo className="w-3.5 h-3.5" />, color: 'text-indigo-500' },
              { name: 'Quan Vũ', role: 'Tiền Phong', icon: <Code className="w-3.5 h-3.5" />, color: 'text-red-500' },
              { name: 'Tư Mã Ý', role: 'Giám Sát', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: 'text-purple-500' }
            ].map((agent) => {
              const isActive = currentAgent === agent.name;
              return (
                <div key={agent.name} className={`flex items-center justify-between p-2 rounded-md transition-all duration-300 ${isActive ? 'bg-primary/10 border border-primary/20 shadow-sm' : 'opacity-60 grayscale-[0.5]'}`}>
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-full ${isActive ? 'bg-primary/20 ' + agent.color : 'bg-muted'}`}>
                      {agent.icon}
                    </div>
                    <div>
                      <div className={`text-[11px] font-bold ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{agent.name}</div>
                      <div className="text-[9px] text-muted-foreground/80 leading-tight">{agent.role}</div>
                    </div>
                  </div>
                  {isActive && (
                    <div className="flex gap-0.5">
                      <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t bg-gradient-to-t from-muted/30 to-transparent">
        <div className="text-[10px] text-center text-muted-foreground/60 italic">
          Toot AI v1.0 • Built with ❤️
        </div>
      </div>
    </div>
  );
}
