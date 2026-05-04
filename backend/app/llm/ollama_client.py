import httpx
import json
import logging

class OllamaClient:
    def __init__(self, base_url="http://127.0.0.1:11434"):
        self.base_url = base_url
        self.timeout = httpx.Timeout(120.0, connect=5.0)

    async def generate(self, model: str, prompt: str, system: str = ""):
        """
        Simple generation without streaming for now.
        """
        url = f"{self.base_url}/api/generate"
        payload = {
            "model": model,
            "prompt": prompt,
            "system": system,
            "stream": False,
            "options": {
                "temperature": 0.7
            }
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                return response.json().get("response", "")
            except Exception as e:
                logging.error(f"Ollama generation error: {e}")
                return f"Error: Failed to connect to Ollama ({e}). Đảm bảo Ollama đang chạy tại {self.base_url}."

    async def chat(self, model: str, messages: list):
        """
        Chat completion with history.
        """
        url = f"{self.base_url}/api/chat"
        payload = {
            "model": model,
            "messages": messages,
            "stream": False
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            try:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                return response.json().get("message", {}).get("content", "")
            except Exception as e:
                logging.error(f"Ollama chat error: {e}")
    async def list_models(self):
        """
        Fetches installed models from local Ollama instance.
        """
        url = f"{self.base_url}/api/tags"
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(url)
                response.raise_for_status()
                data = response.json()
                raw_models = data.get("models", [])
                
                return [{
                    "id": m.get("name"),
                    "name": m.get("name"),
                    "provider": "ollama"
                } for m in raw_models]
        except Exception as e:
            logging.warning(f"Ollama list_models error: {e}")
            return []

ollama = OllamaClient()
