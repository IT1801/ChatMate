const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = {
  async getConversations() {
    const res = await fetch(`${API_URL}/conversations`);
    if (!res.ok) throw new Error('Failed to fetch conversations');
    return res.json();
  },

  async getConversation(id) {
    const res = await fetch(`${API_URL}/conversations/${id}`);
    if (!res.ok) throw new Error('Failed to fetch conversation');
    return res.json();
  },

  async deleteConversation(id) {
    const res = await fetch(`${API_URL}/conversations/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete conversation');
    return res.json();
  },

  async getTools() {
    const res = await fetch(`${API_URL}/tools`);
    if (!res.ok) throw new Error('Failed to fetch tools');
    return res.json();
  },

  async getMcpServers() {
    const res = await fetch(`${API_URL}/mcp/servers`);
    if (!res.ok) throw new Error('Failed to fetch MCP servers');
    return res.json();
  }
};
