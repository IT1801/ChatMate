import { MessageSquare, Plus, Settings as SettingsIcon } from 'lucide-react';

export function Sidebar({ 
  conversations, 
  activeId, 
  onSelect, 
  onNew, 
  onOpenSettings 
}) {
  return (
    <div className="w-64 bg-secondary flex flex-col h-full border-r border-border">
      <div className="p-4 flex items-center justify-between border-b border-border">
        <h1 className="font-bold text-lg text-primary">ChatMate</h1>
        <button 
          onClick={onOpenSettings}
          className="p-2 hover:bg-muted rounded-full transition-colors"
          title="Settings"
        >
          <SettingsIcon size={20} className="text-muted-foreground hover:text-primary" />
        </button>
      </div>
      
      <div className="p-4">
        <button 
          onClick={onNew}
          className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:opacity-90 transition-opacity font-medium"
        >
          <Plus size={20} />
          New Chat
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {conversations.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm mt-4">No conversations yet</p>
        ) : (
          conversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => onSelect(conv)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors ${
                activeId === conv.id ? 'bg-primary/20 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              <MessageSquare size={18} />
              <span className="truncate flex-1">{conv.title}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
