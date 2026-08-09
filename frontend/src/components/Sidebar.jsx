import { MessageSquare, Plus, Settings as SettingsIcon, Trash2 } from 'lucide-react';

export function Sidebar({ 
  conversations, 
  activeId, 
  onSelect, 
  onNew, 
  onOpenSettings,
  onDelete
}) {
  return (
    <div className="w-64 bg-secondary flex flex-col h-full border-r border-border">
      <div className="p-4 flex items-center justify-between border-b border-border">
        <h1 className="font-bold text-lg text-primary">ChatMate</h1>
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
            <div 
              key={conv.id}
              className={`group flex items-center gap-2 px-3 py-3 rounded-lg transition-colors ${
                activeId === conv.id ? 'bg-primary/20 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              <button
                onClick={() => onSelect(conv)}
                className="flex-1 flex items-center gap-3 truncate text-left"
              >
                <MessageSquare size={18} />
                <span className="truncate">{conv.title}</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 text-muted-foreground hover:text-red-500 rounded transition-all"
                title="Delete Chat"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-border">
        <button 
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <SettingsIcon size={20} />
          <span className="font-medium">Settings</span>
        </button>
      </div>
    </div>
  );
}
