from openai import OpenAI
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


def call_openai(system_prompt: str, user_content: str, api_key: str = None, model: str = None) -> dict:
    api_key = api_key or os.getenv("OPENAI_API_KEY", "")
    model = model or os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    if not api_key:
        raise ValueError("OpenAI API key not configured")

    client = OpenAI(api_key=api_key)
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        temperature=0.7,
        max_tokens=8000,
    )

    return {
        "content": response.choices[0].message.content,
        "provider": "openai",
        "model": model,
    }
