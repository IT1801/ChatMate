from typing import Dict, Any, List
import datetime
import math

class ToolRegistry:
    def __init__(self):
        self.tools = {}
        self._register_default_tools()

    def _register_default_tools(self):
        self.register_tool(
            name="calculator",
            description="Evaluate simple mathematical expressions (e.g. '2 + 2', 'math.sqrt(16)').",
            schema={
                "type": "object",
                "properties": {
                    "expression": {"type": "string"}
                },
                "required": ["expression"]
            },
            handler=self._calculator_handler
        )
        
        self.register_tool(
            name="current_datetime",
            description="Get the current date and time.",
            schema={"type": "object", "properties": {}},
            handler=self._datetime_handler
        )
        
        self.register_tool(
            name="web_search",
            description="Placeholder for web search functionality.",
            schema={
                "type": "object",
                "properties": {
                    "query": {"type": "string"}
                },
                "required": ["query"]
            },
            handler=self._web_search_handler
        )

    def register_tool(self, name: str, description: str, schema: dict, handler: callable):
        self.tools[name] = {
            "name": name,
            "description": description,
            "schema": schema,
            "handler": handler
        }

    def get_tools_list(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": t["name"],
                "description": t["description"],
                "schema": t["schema"]
            }
            for t in self.tools.values()
        ]

    async def execute_tool(self, name: str, kwargs: dict) -> str:
        if name not in self.tools:
            return f"Error: Tool '{name}' not found."
        try:
            return await self.tools[name]["handler"](**kwargs)
        except Exception as e:
            return f"Error executing tool {name}: {str(e)}"

    async def _calculator_handler(self, expression: str) -> str:
        try:
            # SAFE EVAL FOR DEMO PURPOSES ONLY
            allowed_names = {k: v for k, v in math.__dict__.items() if not k.startswith("__")}
            result = eval(expression, {"__builtins__": {}}, allowed_names)
            return str(result)
        except Exception as e:
            return f"Failed to evaluate: {e}"

    async def _datetime_handler(self) -> str:
        return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
    async def _web_search_handler(self, query: str) -> str:
        return f"Mock search results for: {query}\n1. https://example.com/result1\n2. https://example.com/result2"

tools_registry = ToolRegistry()
