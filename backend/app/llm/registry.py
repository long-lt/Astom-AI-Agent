from typing import Dict, Any

# Registry structure based on user requirements
# Registry structure based on user requirements (Beeknoee Verified List)
REGISTRY: Dict[str, Any] = {
    "models": {
        "gpt-oss": {
            "provider": "beeknoee",
            "model": "openai/gpt-oss-120b"
        },
        "claude-sonnet": {
            "provider": "beeknoee",
            "model": "claude-sonnet-4-6"
        },
        "claude-haiku": {
            "provider": "beeknoee",
            "model": "claude-haiku-4-5-20251001"
        },
        "glm-flash": {
            "provider": "beeknoee",
            "model": "glm-4.7-flash"
        },
        "qwen-instruct": {
            "provider": "beeknoee",
            "model": "qwen-3-235b-a22b-instruct-2507"
        },
        "llama-8b": {
            "provider": "beeknoee",
            "model": "llama3.1-8b"
        }
    },

    "agents": {
        "planning": {
            "primary": "gpt-oss",
            "fast": "glm-flash",
            "specialist": "claude-sonnet"
        },
        "task": {
            "primary": "claude-sonnet-4-6",
            "fallback": "claude-haiku"
        },
        "coding": {
            "primary": "qwen-instruct",
            "specialist": "claude-sonnet",
            "fallback": "gpt-oss"
        },
        "review": {
            "primary": "claude-haiku",
            "specialist": "claude-sonnet",
            "fast": "glm-flash"
        }
    }
}

def resolve_model(role: str, mode: str = "primary") -> Dict[str, str]:
    """
    Resolves the actual model name and provider.
    Supports:
    - Composite IDs: "provider:model_id" (e.g., "beeknoee:gpt-4")
    - Role-based modes: "primary", "local", "fast"
    - Legacy IDs: "gemini-pro"
    """
    # 1. Check for Composite ID (provider:id)
    if ":" in mode:
        prov, mid = mode.split(":", 1)
        return {"provider": prov, "model": mid}

    # 2. Check if 'mode' is a direct model_id in hardcoded registry
    if mode in REGISTRY["models"]:
        return REGISTRY["models"][mode]

    # 3. Resolve via role-based mapping
    model_id = REGISTRY["agents"].get(role, {}).get(mode)
    if not model_id:
        model_id = REGISTRY["agents"].get(role, {}).get("primary")
    
    # 4. Final resolution of model_id
    if model_id in REGISTRY["models"]:
        return REGISTRY["models"][model_id]
        
    # User requirement: Fallback to a confirmed default Beeknoee model
    return {"provider": "beeknoee", "model": "glm-4.7-flash"}
