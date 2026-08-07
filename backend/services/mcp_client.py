from typing import List, Dict, Any

class MCPClientManager:
    def __init__(self):
        # Mock configuration for MCP servers
        self.servers = [
            {
                "id": "local_fs",
                "name": "Local File System",
                "status": "not_configured", # disconnected, connected, not_configured
                "description": "Access local files (Mock)"
            }
        ]
        
    def get_servers(self) -> List[Dict[str, Any]]:
        return self.servers
        
    def get_tools(self) -> List[Dict[str, Any]]:
        # In a real implementation, this would connect to configured MCP servers and list their tools
        return []

    async def execute_tool(self, server_id: str, tool_name: str, args: dict) -> str:
        return f"MCP execution mock for server {server_id}, tool {tool_name}"

mcp_manager = MCPClientManager()
