import requests
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


def call_openrouter(system_prompt: str, user_content: str, api_key: str = None, model: str = None) -> dict:
    api_key = api_key or os.getenv("OPENROUTER_API_KEY", "")
    model = model or os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3-70b-instruct:free")

    if not api_key:
        raise ValueError("OpenRouter API key not configured")

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "AI Kids Learning Game",
        },
        json={
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            "temperature": 0.7,
            "max_tokens": 8000,
        },
        timeout=60,
    )

    if response.status_code == 429:
        raise ConnectionError("Rate limited (429)")
    response.raise_for_status()

    data = response.json()
    return {
        "content": data["choices"][0]["message"]["content"],
        "provider": "openrouter",
        "model": model,
    }
