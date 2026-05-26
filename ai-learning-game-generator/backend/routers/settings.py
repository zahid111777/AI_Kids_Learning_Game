from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from schemas.llm import ProviderUpdate, ProviderTest
from services.auth_service import get_current_user
from services.llm_service import get_provider_status, call_llm
from services.encryption_service import encrypt_value

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/providers")
def provider_status(current_user: User = Depends(get_current_user)):
    return get_provider_status()


@router.put("/providers")
def update_providers(data: ProviderUpdate, db: Session = Depends(get_db),
                     current_user: User = Depends(get_current_user)):
    if data.groq_api_key:
        current_user.encrypted_groq_key = encrypt_value(data.groq_api_key)
    if data.openrouter_api_key:
        current_user.encrypted_openrouter_key = encrypt_value(data.openrouter_api_key)
    if data.openai_api_key:
        current_user.encrypted_openai_key = encrypt_value(data.openai_api_key)
    if data.gemini_api_key:
        current_user.encrypted_gemini_key = encrypt_value(data.gemini_api_key)
    if data.preferred_provider:
        current_user.preferred_provider = data.preferred_provider

    db.commit()
    return {"message": "Provider settings updated"}


@router.post("/providers/test")
def test_provider(data: ProviderTest, current_user: User = Depends(get_current_user)):
    try:
        result = call_llm(
            system_prompt="You are a helpful assistant.",
            user_content="Say 'Hello! Connection successful.' in exactly those words.",
            preferred_provider=data.provider,
        )
        return {"status": "success", "provider": data.provider, "response": result["content"][:100]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Provider test failed: {str(e)}")
