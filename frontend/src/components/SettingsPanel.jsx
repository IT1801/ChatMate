import { useState, useEffect } from 'react';
import { api } from '../api';
import { X, Server, Wrench, Settings } from 'lucide-react';

export function SettingsPanel({ onClose }) {
  const [tools, setTools] = useState([]);
  const [mcpServers, setMcpServers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [toolsData, mcpData] = await Promise.all([
          api.getTools(),
          api.getMcpServers()
        ]);
        setTools(toolsData.tools || []);
        setMcpServers(mcpData.servers || []);
      } catch (err) {
        console.error("Failed to fetch settings data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-secondary border border-border w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Settings className="text-primary" />
            <h2 className="text-xl font-bold">Configuration & Status</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-8">
          {/* Tools Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Wrench className="text-primary" size={20} />
              <h3 className="text-lg font-semibold">Available Tools</h3>
            </div>
            {loading ? (
              <p className="text-muted-foreground">Loading tools...</p>
            ) : (
              <div className="grid gap-3">
                {tools.map(tool => (
                  <div key={tool.name} className="bg-background p-4 rounded-lg border border-border">
                    <h4 className="font-medium text-primary mb-1">{tool.name}</h4>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* MCP Servers Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Server className="text-primary" size={20} />
              <h3 className="text-lg font-semibold">MCP Servers</h3>
            </div>
            {loading ? (
              <p className="text-muted-foreground">Loading servers...</p>
            ) : mcpServers.length === 0 ? (
              <p className="text-muted-foreground">No MCP servers configured.</p>
            ) : (
              <div className="grid gap-3">
                {mcpServers.map(server => (
                  <div key={server.id} className="bg-background p-4 rounded-lg border border-border flex justify-between items-center">
                    <div>
                      <h4 className="font-medium">{server.name}</h4>
                      <p className="text-sm text-muted-foreground">{server.description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      server.status === 'connected' ? 'bg-green-500/20 text-green-400' :
                      server.status === 'not_configured' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {server.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
