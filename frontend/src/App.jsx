import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { SettingsPanel } from './components/SettingsPanel';
import { useChat } from './hooks/useChat';
import { useVoice } from './hooks/useVoice';
import { api } from './api';

function App() {
  const [conversations, setConversations] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    loadConversation,
    newConversation,
    activeConversationId
  } = useChat();

  const voiceProps = useVoice((transcript) => {
    // If voice hook sends transcript directly, we could handle it here
    // But currently we pass it down to ChatArea to handle filling input
  });

  useEffect(() => {
    fetchConversations();
  }, []);

  // Refresh conversations list whenever active conversation changes (e.g. new one created)
  useEffect(() => {
    if (activeConversationId) {
      fetchConversations();
    }
  }, [activeConversationId]);

  const fetchConversations = async () => {
    try {
      const data = await api.getConversations();
      setConversations(data);
    } catch (err) {
      console.error("Failed to load conversations:", err);
    }
  };

  const handleSelectConversation = async (conv) => {
    try {
      const data = await api.getConversation(conv.id);
      loadConversation(conv.id, data.messages);
    } catch (err) {
      console.error("Failed to load conversation messages:", err);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar 
        conversations={conversations}
        activeId={activeConversationId}
        onSelect={handleSelectConversation}
        onNew={newConversation}
        onOpenSettings={() => setShowSettings(true)}
      />
      
      <main className="flex-1 min-w-0">
        <ChatArea 
          messages={messages}
          isLoading={isLoading}
          error={error}
          onSendMessage={sendMessage}
          voiceProps={voiceProps}
        />
      </main>

      {showSettings && (
        <SettingsPanel onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}

export default App;
