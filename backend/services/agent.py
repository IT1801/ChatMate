import asyncio
import json
from typing import List, Dict, Any, AsyncGenerator
from openai import AsyncOpenAI
from backend.core.config import settings
from backend.services.tools import tools_registry

class AgentService:
    def __init__(self):
        self.use_mock = not settings.OPENAI_API_KEY
        if not self.use_mock:
            self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

    async def get_chat_response(self, messages: List[Dict[str, str]], stream: bool = True) -> AsyncGenerator[str, None]:
        if self.use_mock:
            return self._mock_response(messages)
            
        return self._openai_response(messages, stream)
        
    async def _mock_response(self, messages: List[Dict[str, str]]) -> AsyncGenerator[str, None]:
        last_message = messages[-1]["content"] if messages else ""
        
        # Super simple mock logic to demonstrate tool usage
        if "calculate" in last_message.lower():
            yield json.dumps({"type": "tool_call", "name": "calculator", "args": {"expression": "2 + 2"}}) + "\n"
            yield json.dumps({"type": "content", "content": "I calculated 2+2."}) + "\n"
            return
            
        mock_reply = f"[Mock Response] You said: '{last_message}'. Provide an API key to enable the real LLM."
        words = mock_reply.split(" ")
        
        for word in words:
            yield json.dumps({"type": "content", "content": word + " "}) + "\n"
            await asyncio.sleep(0.05)

    async def _openai_response(self, messages: List[Dict[str, str]], stream: bool) -> AsyncGenerator[str, None]:
        formatted_messages = []
        for msg in messages:
            # Simplistic mapping
            formatted_messages.append({"role": msg["role"], "content": msg["content"]})
            
        openai_tools = [
            {
                "type": "function",
                "function": {
                    "name": t["name"],
                    "description": t["description"],
                    "parameters": t["schema"]
                }
            }
            for t in tools_registry.get_tools_list()
        ]
        
        try:
            response = await self.client.chat.completions.create(
                model="gpt-3.5-turbo", # or 4o-mini
                messages=formatted_messages,
                tools=openai_tools if openai_tools else None,
                stream=True
            )
            
            async for chunk in response:
                if chunk.choices and len(chunk.choices) > 0:
                    delta = chunk.choices[0].delta
                    if delta.tool_calls:
                        for tool_call in delta.tool_calls:
                            if tool_call.function:
                                yield json.dumps({
                                    "type": "tool_call_stream",
                                    "name": tool_call.function.name,
                                    "args_chunk": tool_call.function.arguments or ""
                                }) + "\n"
                    elif delta.content:
                        yield json.dumps({"type": "content", "content": delta.content}) + "\n"
        except Exception as e:
            yield json.dumps({"type": "error", "content": str(e)}) + "\n"

agent_service = AgentService()
