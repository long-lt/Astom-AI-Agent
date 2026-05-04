import os
import logging
from dotenv import load_dotenv
try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None

load_dotenv()

class GeminiClient:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.client = None
        if genai and self.api_key and self.api_key != "your_google_api_key_here":
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logging.error(f"Failed to initialize Gemini Client: {e}")

    async def generate(self, model: str, prompt: str, system: str = ""):
        """
        Gemini generation using google-genai SDK.
        """
        if not self.api_key or self.api_key == "your_google_api_key_here":
            return "Error: GEMINI_API_KEY chưa được thiết lập trong file .env"
        
        if not self.client:
            # Try to re-initialize if it failed before
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                return f"Error: Gemini SDK initialization failed ({e})"

        try:
            # The SDK handles the 'models/' prefix internally if needed, 
            # but we can pass the model name as is from our registry.
            
            config = {}
            if system:
                config['system_instruction'] = system
            
            # Using synchronous version for now as the simple SDK might not be fully async-first 
            # or we might need to use its async client if available.
            # However, for our background task orchestrator, a synchronous call is often wrapped or handled.
            # To stay as async-friendly as possible, we could run in executor if needed.
            
            response = self.client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system if system else None,
                    temperature=0.7
                )
            )
            
            if not response or not response.text:
                return f"Error: No response text from Gemini. Response object: {response}"
            
            return response.text

        except Exception as e:
            logging.error(f"Gemini SDK generation error: {e}")
            return f"Error: Gemini SDK call failed ({e})"

    async def chat(self, model: str, messages: list):
        """
        Gemini Chat using SDK.
        """
        # For simplicity, we can pass the list of messages or use generate_content
        # The new SDK has better support for contents list.
        if not self.client:
            return await self.generate(model, str(messages))

        try:
            # messages should be in the format [{'role': 'user', 'parts': [{'text': '...'}]}, ...]
            # For our current system, we might need a converter.
            # But generate() handles the most common case.
            return await self.generate(model, str(messages))
        except Exception as e:
            return f"Error in Gemini SDK Chat: {e}"

gemini = GeminiClient()
