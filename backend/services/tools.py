from langchain_core.tools import tool
import datetime
import math
from backend.services.rag import rag_service

@tool
def calculator(expression: str) -> str:
    """Evaluate simple mathematical expressions (e.g. '2 + 2', 'math.sqrt(16)')."""
    try:
        # SAFE EVAL FOR DEMO PURPOSES ONLY
        allowed_names = {k: v for k, v in math.__dict__.items() if not k.startswith("__")}
        result = eval(expression, {"__builtins__": {}}, allowed_names)
        return str(result)
    except Exception as e:
        return f"Failed to evaluate: {e}"

@tool
def current_datetime() -> str:
    """Get the current date and time."""
    return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

@tool
def web_search(query: str) -> str:
    """Placeholder for web search functionality."""
    return f"Mock search results for: {query}\n1. https://example.com/result1\n2. https://example.com/result2"

@tool
def rag(query: str) -> str:
    """Search uploaded documents for relevant context using Vector DB."""
    return rag_service.search(query)

tools_list = [calculator, current_datetime, web_search, rag]
