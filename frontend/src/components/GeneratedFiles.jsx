import { Folder, FolderOpen, FileText, FileCode, Search } from 'lucide-react';
import { useState } from 'react';

const FileIcon = ({ name }) => {
  if (!name) return <FileText className="w-4 h-4 text-gray-400" />;
  if (name.endsWith('.md')) return <FileText className="w-4 h-4 text-blue-400" />;
  if (name.endsWith('.dart')) return <FileCode className="w-4 h-4 text-teal-500" />;
  return <FileText className="w-4 h-4 text-gray-400" />;
};

const FileTreeItem = ({ item, level = 0, selectedFileId, onSelect }) => {
  const [isOpen, setIsOpen] = useState(true);
  const isFolder = item.status === 'folder';
  const isSelected = item.id === selectedFileId;

  return (
    <div>
      <div 
        className={`flex items-center gap-2 py-1.5 px-2 rounded-sm cursor-pointer text-sm group transition-colors ${isSelected ? 'bg-primary/20 text-primary font-medium' : 'hover:bg-secondary'}`}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => {
          if (isFolder) setIsOpen(!isOpen);
          else onSelect(item);
        }}
      >
        {isFolder ? (
          isOpen ? <FolderOpen className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-yellow-500'}`} /> : <Folder className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-yellow-500'}`} />
        ) : (
           <FileIcon name={item.name} />
        )}
        <span className={`${isSelected ? 'text-primary' : 'text-foreground'} flex-1`}>{item.name}</span>
        {item.status === 'created' && <span className="text-[10px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-1.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">A</span>}
        {item.status === 'modified' && <span className="text-[10px] bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-1.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">M</span>}
      </div>
      {isFolder && isOpen && item.children && (
        <div className="flex flex-col">
          {item.children.map(child => (
            <FileTreeItem key={child.id} item={child} level={level + 1} selectedFileId={selectedFileId} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export function GeneratedFiles({ files, selectedFileId, onSelectFile }) {
  return (
    <div className="bg-card border rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b bg-muted/20 flex justify-between items-center">
        <h2 className="text-sm font-semibold text-foreground">Generated Files</h2>
        <div className="relative">
          <Search className="w-3 h-3 absolute left-2 top-1.5 text-muted-foreground" />
          <input type="text" placeholder="Search..." className="w-full text-xs pl-6 pr-2 py-1 bg-background border rounded-sm focus:outline-none focus:border-primary" />
        </div>
      </div>
      <div className="p-2 overflow-y-auto flex-1 font-mono text-sm">
        {files.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground mt-8">No files generated yet.</div>
        ) : (
          files.map(file => (
            <FileTreeItem key={file.id} item={file} selectedFileId={selectedFileId} onSelect={onSelectFile} />
          ))
        )}
      </div>
    </div>
  );
}
