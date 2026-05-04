import { X, FileCode, CheckCircle2 } from 'lucide-react';

export function DiffViewer({ file, onClose }) {
  if (!file) return null;

  // Mock previous content if modified, otherwise empty for created files
  const isCreated = file.status === 'created';
  const oldContent = file.oldContent || (isCreated ? '' : '// Default mocked previous state\nvoid main() {\n  // TODO: Add logic\n}');
  const newContent = file.content || '';

  const renderPane = (title, code, type) => {
    const lines = code.split('\n');
    const bgs = type === 'old' ? 'bg-red-900/20 block w-full' : type === 'new' && !isCreated ? 'bg-green-900/20 block w-full' : '';
    
    return (
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 border-r border-[#3c3c3c] last:border-r-0">
        <div className="sticky top-0 bg-[#2d2d2d] py-1.5 px-4 text-[#cccccc] text-[11px] font-sans shadow-sm z-10 border-b border-[#3c3c3c] flex justify-between items-center tracking-wide">
          <span>{title}</span>
          {type === 'new' && <span className="text-emerald-400 font-medium">LATEST</span>}
        </div>
        <div className="flex-1 flex overflow-y-auto bg-[#1e1e1e]">
          {/* Line Numbers */}
          <div className="w-12 shrink-0 bg-[#1e1e1e] border-r border-[#3c3c3c] text-[#858585] text-[12px] py-3 text-right pr-3 select-none flex flex-col font-mono">
            {lines.map((_, i) => (
               <div key={i} className="h-6 leading-6 opacity-70">{i + 1}</div>
            ))}
          </div>
          {/* Code */}
          <div className="flex-1 py-3 px-4 text-[13px] leading-6 text-[#d4d4d4] overflow-x-auto min-w-max font-mono custom-scrollbar">
            {lines.map((line, i) => {
               // Pseudo syntax highlighting
               const isComment = line.trim().startsWith('//') || line.trim().startsWith('#');
               let highlightedLine = line;
               
               if (isComment) {
                 highlightedLine = <span className="text-[#6A9955]">{line}</span>;
               } else {
                 // Basic keyword coloring
                 const parts = line.split(/(:|=>|\{|\}|\(|\)|\[|\]|;|,| )/g);
                 highlightedLine = parts.map((part, idx) => {
                   if (['void', 'class', 'import', 'return', 'const', 'final', 'var', 'if', 'else', 'function'].includes(part)) return <span key={idx} className="text-[#C586C0] font-medium">{part}</span>;
                   if (['String', 'int', 'bool', 'Widget', 'runApp', 'MyApp', 'print'].includes(part)) return <span key={idx} className="text-[#4EC9B0]">{part}</span>;
                   if (part.startsWith("'") || part.startsWith('"')) return <span key={idx} className="text-[#CE9178]">{part}</span>;
                   return part;
                 });
               }

               return (
                 <div key={i} className={`h-6 whitespace-pre ${bgs}`}>
                   {highlightedLine || ' '}
                 </div>
               );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-card border rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b bg-muted/20 flex justify-between items-center min-h-[48px]">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <FileCode className="w-4 h-4 text-primary" />
          {file.name} 
          <span className="text-[10px] bg-secondary/80 px-2 py-0.5 rounded border text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" /> Auto-generated
          </span>
        </h2>
        <button onClick={onClose} className="p-1 hover:bg-secondary rounded-sm transition-colors text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        {!isCreated && renderPane('Old Version', oldContent, 'old')}
        {renderPane(isCreated ? 'Generated Source' : 'New Version', newContent, 'new')}
      </div>
    </div>
  );
}
