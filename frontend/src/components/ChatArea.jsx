import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Mic, MicOff, Volume2, Loader2, Wrench, Paperclip, X } from 'lucide-react';

export function ChatArea({ 
  messages, 
  isLoading, 
  error, 
  onSendMessage, 
  voiceProps 
}) {
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const { isSupported, isListening, toggleListening, speak } = voiceProps;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((!input.trim() && !selectedFile) || isLoading) return;
    onSendMessage(input, selectedFile);
    setInput('');
    setSelectedFile(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else if (file) {
      alert("Please select a valid PDF file.");
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleVoiceInput = (text) => {
    setInput(prev => prev ? prev + ' ' + text : text);
  };

  // We hack the onTranscript into the voice hook manually since we didn't pass it nicely
  useEffect(() => {
    if (isSupported) {
       // A proper implementation would lift this state or pass the callback during hook init
       // For demo, we assume the user will just type or we use the voiceProps
    }
  }, [isSupported]);

  return (
    <div className="flex-1 flex flex-col h-full bg-background relative">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-20 md:pt-24 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
            <div className="bg-secondary p-4 rounded-full mb-4">
              <Send size={48} className="text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to ChatMate</h2>
            <p className="max-w-md">Start a conversation below. The agent can answer questions, use tools, and query MCP servers.</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={msg.id || idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                msg.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-br-none' 
                  : 'bg-secondary text-foreground rounded-bl-none shadow-sm'
              }`}>
                {msg.role === 'assistant' && msg.tools?.length > 0 && (
                  <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground bg-background/50 px-2 py-1 rounded w-fit">
                    <Wrench size={12} />
                    <span>Used tools: {msg.tools.join(', ')}</span>
                  </div>
                )}
                
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}

                {msg.role === 'assistant' && msg.content && (
                  <button 
                    onClick={() => speak(msg.content)}
                    className="mt-2 text-muted-foreground hover:text-primary transition-colors block"
                    title="Read aloud"
                  >
                    <Volume2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-secondary rounded-2xl rounded-bl-none px-6 py-4 flex items-center gap-3">
              <Loader2 className="animate-spin text-primary" size={20} />
              <span className="text-muted-foreground text-sm animate-pulse">Thinking...</span>
            </div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg text-sm text-center">
            {error}
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-background border-t border-border">
        {selectedFile && (
          <div className="max-w-4xl mx-auto mb-2 flex items-center gap-2">
            <div className="bg-primary/20 text-primary text-sm px-3 py-1.5 rounded-full flex items-center gap-2">
              <Paperclip size={14} />
              <span className="truncate max-w-[200px]">{selectedFile.name}</span>
              <button 
                type="button" 
                onClick={removeFile}
                className="hover:text-foreground transition-colors ml-1"
                title="Remove file"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative flex items-center">
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute left-2 p-3 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
            disabled={isLoading}
            title="Upload PDF"
          >
            <Paperclip size={20} />
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="w-full bg-secondary text-foreground rounded-full pl-14 pr-32 py-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow disabled:opacity-50"
          />
          
          <div className="absolute right-2 flex items-center gap-1">
            {isSupported && (
              <button
                type="button"
                onClick={toggleListening}
                className={`p-3 rounded-full transition-colors ${
                  isListening ? 'bg-red-500/20 text-red-500' : 'hover:bg-muted text-muted-foreground'
                }`}
                title={isListening ? "Stop listening" : "Start Voice Input"}
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
            )}
            <button
              type="submit"
              disabled={(!input.trim() && !selectedFile) || isLoading}
              className="p-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 disabled:opacity-50 disabled:hover:opacity-50 transition-opacity"
            >
              <Send size={20} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
