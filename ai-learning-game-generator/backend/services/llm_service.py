import os
import time
from typing import Optional
from pathlib import Path
from dotenv import load_dotenv
from services.groq_provider import call_groq
from services.openrouter_provider import call_openrouter
from services.openai_provider import call_openai
from services.gemini_provider import call_gemini

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

PROVIDER_CHAIN = ["groq", "openrouter", "gemini", "openai"]

PROVIDER_FUNCTIONS = {
    "groq": call_groq,
    "openrouter": call_openrouter,
    "openai": call_openai,
    "gemini": call_gemini,
}


def _is_provider_configured(provider: str) -> bool:
    key_map = {
        "groq": "GROQ_API_KEY",
        "openrouter": "OPENROUTER_API_KEY",
        "openai": "OPENAI_API_KEY",
        "gemini": "GEMINI_API_KEY",
    }
    return bool(os.getenv(key_map.get(provider, ""), ""))


def call_llm(
    system_prompt: str,
    user_content: str,
    preferred_provider: str = "auto",
    user_keys: Optional[dict] = None,
) -> dict:
    """
    Unified LLM call with fallback chain.
    If preferred_provider is set (not 'auto'), try that first.
    On failure/429, retry once then fallback to next provider.
    """
    user_keys = user_keys or {}

    if preferred_provider != "auto" and preferred_provider in PROVIDER_FUNCTIONS:
        chain = [preferred_provider] + [p for p in PROVIDER_CHAIN if p != preferred_provider]
    else:
        chain = PROVIDER_CHAIN

    last_error = None
    for provider in chain:
        if not _is_provider_configured(provider) and provider not in user_keys:
            continue

        func = PROVIDER_FUNCTIONS[provider]
        api_key = user_keys.get(provider)

        for attempt in range(2):  # retry once on 429
            try:
                kwargs = {"system_prompt": system_prompt, "user_content": user_content}
                if api_key:
                    kwargs["api_key"] = api_key
                return func(**kwargs)
            except ConnectionError:
                if attempt == 0:
                    time.sleep(1)
                    continue
                break
            except Exception as e:
                last_error = e
                break

    raise Exception(f"All LLM providers failed. Last error: {last_error}")


def get_provider_status() -> list:
    statuses = []
    model_map = {
        "groq": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
        "openrouter": os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3-70b-instruct:free"),
        "openai": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        "gemini": os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
    }
    for provider in PROVIDER_CHAIN:
        configured = _is_provider_configured(provider)
        statuses.append({
            "provider": provider,
            "configured": configured,
            "model": model_map.get(provider, ""),
            "status": "active" if configured else "inactive",
        })
    return statuses
