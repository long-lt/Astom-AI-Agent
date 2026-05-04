import os
import logging
from typing import List, Dict, Any
from dotenv import load_dotenv
from anthropic import AsyncAnthropic

load_dotenv()

class MiMoClient:
    def __init__(self):
        self.api_key = os.getenv("MIMO_API_KEY")
        self.client = AsyncAnthropic(
            api_key=self.api_key,
            base_url="https://api.xiaomimimo.com/anthropic"
        )

    async def get_models(self) -> List[Dict[str, Any]]:
        """
        Returns available MiMo models.
        """
        return [
            {
                "id": "mimo-v2.5-pro",
                "name": "MiMo v2.5 Pro",
                "provider": "mimo"
            }
        ]

    async def generate(self, model: str, prompt: str, system: str = ""):
        """
        Standard generation.
        """
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})
        
        return await self.chat(model, messages)

    async def chat(self, model: str, messages: list):
        """
        Chat completion API for MiMo using Anthropic SDK.
        """
        if not self.api_key:
            return "Error: MIMO_API_KEY not configured."

        system_text = "You are MiMo, an AI assistant developed by Xiaomi. Today is date: Tuesday, December 16, 2025. Your knowledge cutoff date is December 2024."
        anthropic_messages = []
        
        # SDK của Anthropic yêu cầu tách System Prompt ra khỏi Message History
        for msg in messages:
            if msg.get("role") == "system":
                system_text = msg.get("content", "")
            else:
                anthropic_messages.append({
                    "role": msg.get("role", "user"),
                    "content": msg.get("content", "")
                })

        try:
            response = await self.client.messages.create(
                model="mimo-v2.5-pro", # Hardcode theo thiết lập của bạn để đảm bảo tương thích
                max_tokens=4096,       # Tăng limit vì 1024 thường không đủ cho code generation
                system=system_text,
                messages=anthropic_messages,
                top_p=0.95,
                stream=False,
                temperature=1.0,
            )
            return response.content[0].text
        except Exception as e:
            logging.error(f"MiMo chat error: {e}")
            return f"Error: MiMo API failed ({e})"

mimo = MiMoClient()
