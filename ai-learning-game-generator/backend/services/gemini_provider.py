import google.generativeai as genai
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


def call_gemini(system_prompt: str, user_content: str, api_key: str = None, model: str = None) -> dict:
    api_key = api_key or os.getenv("GEMINI_API_KEY", "")
    model = model or os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

    if not api_key:
        raise ValueError("Gemini API key not configured")

    genai.configure(api_key=api_key)
    gen_model = genai.GenerativeModel(
        model_name=model,
        system_instruction=system_prompt,
    )

    response = gen_model.generate_content(
        user_content,
        generation_config=genai.types.GenerationConfig(
            temperature=0.7,
            max_output_tokens=8000,
        ),
    )

    return {
        "content": response.text,
        "provider": "gemini",
        "model": model,
    }
