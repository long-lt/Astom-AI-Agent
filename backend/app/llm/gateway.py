from app.llm.ollama_client import ollama
from app.llm.gemini_client import gemini
from app.llm.mimo_client import mimo
from app.llm.registry import resolve_model
import logging

class LLMGateway:
    async def _get_fallback_model(self):
        """
        Retrieves a healthy fallback model ID from Beeknoee.
        Prioritizes verified stable models.
        """
        try:
            models = await mimo.get_models()
            if models:
                ids = [m["id"] for m in models]
                # High-priority verified stable models from user feedback
                priorities = [
                    "claude-sonnet-4-6", 
                    "glm-4.7-flash", 
                    "openai/gpt-oss-120b",
                    "claude-haiku-4-5-20251001"
                ]
                for p in priorities:
                    if p in ids:
                        return p
                return models[0]["id"]
        except Exception as e:
            logging.error(f"Failed to fetch fallback models: {e}")
        return "glm-4.7-flash" # Ultimate hardcoded fallback

    async def generate_for_role(self, role: str, mode: str, prompt: str, system: str = ""):
        """
        Resolves the model for a role/mode and routes to the correct provider.
        Includes self-healing fallback to Beeknoee if primary fails.
        """
        config = resolve_model(role, mode)
        provider = config["provider"]
        model_name = config["model"]

        # User requirement: prioritize Beeknoee models
        # If the resolved provider is not beeknoee, we warn but still try (unless we force it)
        # For now, we follow the primary choice but fallback to Beeknoee on error.

        logging.info(f"Routing request for role='{role}' mode='{mode}' to provider='{provider}' model='{model_name}'")

        try:
            result = await self._execute_generate(provider, model_name, prompt, system)
            if isinstance(result, str) and result.startswith("Error"):
                raise Exception(result)
            return result
        except Exception as e:
            logging.warning(f"Primary model failure ({model_name}): {e}. Attempting self-healing fallback...")
            fallback_id = await self._get_fallback_model()
            logging.info(f"Fallback model selected: beeknoee:{fallback_id}")
            return await mimo.generate(fallback_id, prompt, system)

    async def _execute_generate(self, provider: str, model_name: str, prompt: str, system: str):
        if provider == "gemini":
            return await gemini.generate(model_name, prompt, system)
        elif provider == "ollama":
            return await ollama.generate(model_name, prompt, system)
        elif provider == "beeknoee":
            return await mimo.generate(model_name, prompt, system)
        else:
            return f"Error: Unknown provider '{provider}'"

    async def chat_for_role(self, role: str, mode: str, messages: list):
        """
        Resolves the model and routes chat history to the provider.
        Includes self-healing fallback to Beeknoee if primary fails.
        """
        config = resolve_model(role, mode)
        provider = config["provider"]
        model_name = config["model"]

        try:
            result = await self._execute_chat(provider, model_name, messages)
            if isinstance(result, str) and result.startswith("Error"):
                raise Exception(result)
            return result
        except Exception as e:
            logging.warning(f"Primary model failure ({model_name}): {e}. Attempting self-healing fallback...")
            fallback_id = await self._get_fallback_model()
            return await mimo.chat(fallback_id, messages)

    async def _execute_chat(self, provider: str, model_name: str, messages: list):
        if provider == "gemini":
            return await gemini.chat(model_name, messages)
        elif provider == "ollama":
            return await ollama.chat(model_name, messages)
        elif provider == "beeknoee":
            return await mimo.chat(model_name, messages)
        else:
            return f"Error: Unknown provider '{provider}'"

gateway = LLMGateway()
