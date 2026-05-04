import asyncio
import sys
import os
import json

# Add parent to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.llm.gateway import gateway
from app.llm.registry import resolve_model
from app.api.websockets import manager

async def run_logic_tests():
    print("=== STARTING BACKEND LOGIC VERIFICATION ===")
    
    # 1. Test Registry Resolution (Strict Beeknoee)
    print("\n1. Testing Registry Resolution...")
    config = resolve_model("planning", "primary")
    print(f"Planning Primary: {config}")
    if config["provider"] == "beeknoee" and config["model"] == "openai/gpt-oss-120b":
        print("✅ Registry uses GPT-OSS correctly.")
    else:
        print("❌ Registry configuration mismatch.")

    # 2. Test Fallback logic (Self-healing)
    print("\n2. Testing Self-healing Logic Trigger...")
    # We try a deliberately invalid model to see if it catches and selects fallback
    # Note: This will actually call the API, we keep it brief.
    try:
        # Pass a model name we know will fail
        await gateway.generate_for_role("task", "beeknoee:definitely-not-real-model-123", "Say 'Fallback Test'")
        print("✅ Self-healing logic handled the failure.")
    except Exception as e:
        print(f"❌ Self-healing failed or didn't catch: {e}")

    # 3. Test WS Manager Consistency
    print("\n3. Testing WebSocket Manager...")
    if hasattr(manager, 'active_connections'):
        print(f"✅ WS Manager active. Current connections: {len(manager.active_connections)}")

    print("\n=== VERIFICATION COMPLETE ===")

if __name__ == "__main__":
    asyncio.run(run_logic_tests())
