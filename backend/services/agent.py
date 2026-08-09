import asyncio
import json
from typing import List, Dict, AsyncGenerator
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.prebuilt import ToolNode, tools_condition
from backend.core.config import settings
from backend.services.tools import tools_list

class AgentService:
    def __init__(self):
        self.use_mock = not settings.GEMINI_API_KEY
        if not self.use_mock:
            model_name = getattr(settings, "GEMINI_MODEL", "gemini-1.5")
            self.llm = ChatGoogleGenerativeAI(
                model=model_name,
                api_key=settings.GEMINI_API_KEY
            )
            self.tools = tools_list
            self.llm_with_tools = self.llm.bind_tools(self.tools)
            
            # Build LangGraph
            builder = StateGraph(MessagesState)
            builder.add_node("agent", self._call_model)
            builder.add_node("tools", ToolNode(self.tools))
            
            builder.add_edge(START, "agent")
            builder.add_conditional_edges("agent", tools_condition)
            builder.add_edge("tools", "agent")
            
            self.graph = builder.compile()

    async def _call_model(self, state: MessagesState):
        response = await self.llm_with_tools.ainvoke(state["messages"])
        return {"messages": [response]}

    async def get_chat_response(self, messages: List[Dict[str, str]], stream: bool = True) -> AsyncGenerator[str, None]:
        if self.use_mock:
            return self._mock_response(messages)
            
        return self._langgraph_response(messages, stream)
        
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

    async def _langgraph_response(self, messages: List[Dict[str, str]], stream: bool) -> AsyncGenerator[str, None]:
        lc_messages = []
        for m in messages:
            if m["role"] == "user":
                lc_messages.append(HumanMessage(content=m["content"]))
            elif m["role"] == "assistant":
                lc_messages.append(AIMessage(content=m["content"]))
            elif m["role"] == "system":
                lc_messages.append(SystemMessage(content=m["content"]))
                
        try:
            # We use astream_events to get granular events including tools
            async for event in self.graph.astream_events({"messages": lc_messages}, version="v2"):
                kind = event["event"]
                
                # Stream content chunks
                if kind == "on_chat_model_stream":
                    chunk = event["data"]["chunk"]
                    if chunk.content:
                        yield json.dumps({"type": "content", "content": chunk.content}) + "\n"
                        
                # Stream tool calls
                # For Gemini, the tool call might be fully formed in the event data, or we can use on_tool_start
                elif kind == "on_tool_start":
                    tool_name = event["name"]
                    args = event["data"].get("input", {})
                    yield json.dumps({
                        "type": "tool_call_stream",
                        "name": tool_name,
                        "args_chunk": json.dumps(args)
                    }) + "\n"
                    
        except Exception as e:
            yield json.dumps({"type": "error", "content": str(e)}) + "\n"

agent_service = AgentService()
