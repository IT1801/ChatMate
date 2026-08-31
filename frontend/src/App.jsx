import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { SettingsPanel } from './components/SettingsPanel';
import { useChat } from './hooks/useChat';
import { useVoice } from './hooks/useVoice';
import { api } from './api';
import { Login } from './pages/Login';
import { UserMenu } from './components/UserMenu';
// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('chatmate_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Main Chat Workspace component
function ChatWorkspace() {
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

  const handleVoiceTranscript = useCallback((transcript) => {
    // Handle voice input transcript if needed
  }, []);

  const voiceProps = useVoice(handleVoiceTranscript);

  useEffect(() => {
    fetchConversations();
  }, []);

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

  const handleDeleteConversation = async (id) => {
    try {
      await api.deleteConversation(id);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeConversationId === id) {
        newConversation();
      }
    } catch (err) {
      console.error("Failed to delete conversation:", err);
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
        onDelete={handleDeleteConversation}
      />
      
      <main className="flex-1 min-w-0 flex flex-col relative">
        <header className="absolute top-4 right-4 z-10">
          <UserMenu />
        </header>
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

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <ChatWorkspace />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}

export default App;
