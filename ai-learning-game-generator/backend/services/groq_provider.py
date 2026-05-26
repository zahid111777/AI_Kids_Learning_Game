import requests
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


def call_groq(system_prompt: str, user_content: str, api_key: str = None, model: str = None) -> dict:
    api_key = api_key or os.getenv("GROQ_API_KEY", "")
    model = model or os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    if not api_key:
        raise ValueError("Groq API key not configured")

    response = requests.post(
        "https://api.groq.com/openai/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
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
        "provider": "groq",
        "model": model,
    }
