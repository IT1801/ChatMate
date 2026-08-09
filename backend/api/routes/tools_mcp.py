from fastapi import APIRouter, Depends
from typing import List
from backend.services.tools import tools_list
from backend.services.mcp_client import mcp_manager

router_tools = APIRouter()
router_mcp = APIRouter()

@router_tools.get("/")
async def list_tools():
    return {"tools": [
        {
            "name": t.name,
            "description": t.description,
            "schema": t.args_schema.model_json_schema() if t.args_schema else {}
        }
        for t in tools_list
    ]}

@router_mcp.get("/servers")
async def list_mcp_servers():
    return {"servers": mcp_manager.get_servers()}

@router_mcp.get("/tools")
async def list_mcp_tools():
    return {"tools": mcp_manager.get_tools()}
