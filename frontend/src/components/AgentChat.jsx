import { useRef, useEffect, useState } from 'react';
import { MessageSquare, Send, User, Bot, AlertCircle } from 'lucide-react';

export function AgentChat({ messages, onSendMessage }) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage('User', inputValue);
      setInputValue('');
    }
  };

  const getSenderAvatar = (sender) => {
    if (sender === 'User') return <img src="https://api.dicebear.com/7.x/notionists/svg?seed=User&backgroundColor=transparent" className="w-5 h-5 rounded-full border border-primary/20 bg-blue-50 shrink-0" alt="User" />;
    if (sender === 'System') return <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />;
    
    let position = '0% 0%';
    if (sender === 'Gia Các Lượng') position = '0% 0%';
    if (sender === 'Tuân Úc') position = '100% 0%';
    if (sender === 'Quan Vũ') position = '0% 100%';
    if (sender === 'Tư Mã Ý') position = '100% 100%';

    return (
      <div 
        className="w-6 h-6 rounded-full border border-primary/20 shadow-sm shrink-0 bg-white"
        style={{
          backgroundImage: `url('/agents.png')`,
          backgroundSize: '200% 200%',
          backgroundPosition: position,
          backgroundRepeat: 'no-repeat'
        }}
        title={sender}
      />
    );
  };

  const getSenderColor = (sender) => {
    if (sender === 'User') return 'bg-blue-500 text-white';
    if (sender === 'System') return 'bg-gray-800 text-yellow-500 border border-yellow-900/50';
    if (sender === 'Gia Các Lượng') return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
    if (sender === 'Tuân Úc') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
    if (sender === 'Quan Vũ') return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
    if (sender === 'Tư Mã Ý') return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
    return 'bg-secondary text-foreground';
  };

  return (
    <div className="bg-card border rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b bg-muted/20 flex justify-between items-center shrink-0">
        <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground">
          <MessageSquare className="w-4 h-4 text-primary" /> Team Chat
        </h2>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/10 relative custom-scrollbar">
        {messages.map((msg) => {
          const isUser = msg.sender === 'User';

          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-1.5 mb-1 opacity-70">
                {!isUser && getSenderAvatar(msg.sender)}
                <span className="text-[10px] font-medium">
                  {isUser ? 'You' : msg.sender}
                </span>
                <span className="text-[9px]">{msg.timestamp}</span>
              </div>
              <div 
                className={`px-3 py-2 rounded-2xl text-[13px] shadow-sm max-w-[90%]
                  ${getSenderColor(msg.sender)}
                  ${isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'}
                `}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-3 bg-card border-t shrink-0 flex items-end gap-2 group/input">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              handleSend(e);
            }
          }}
          placeholder="Chat với agents..."
          className="flex-1 bg-secondary/50 border border-transparent focus:border-primary/30 focus:bg-background px-3 py-2.5 rounded-xl text-sm transition-all outline-none"
        />
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="w-10 h-10 shrink-0 bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20 rounded-xl flex items-center justify-center disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all duration-200"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
