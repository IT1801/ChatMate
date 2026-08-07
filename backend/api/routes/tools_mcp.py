from fastapi import APIRouter, Depends
from typing import List
from backend.services.tools import tools_registry
from backend.services.mcp_client import mcp_manager

router_tools = APIRouter()
router_mcp = APIRouter()

@router_tools.get("/")
async def list_tools():
    return {"tools": tools_registry.get_tools_list()}

@router_mcp.get("/servers")
async def list_mcp_servers():
    return {"servers": mcp_manager.get_servers()}

@router_mcp.get("/tools")
async def list_mcp_tools():
    return {"tools": mcp_manager.get_tools()}
