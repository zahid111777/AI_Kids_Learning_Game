from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.game import Game
from services.auth_service import get_current_user
from services.worksheet_service import generate_worksheet_pdf

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/{game_id}/worksheet")
def download_worksheet(game_id: int, db: Session = Depends(get_db),
                       current_user: User = Depends(get_current_user)):
    game = db.query(Game).filter(Game.id == game_id, Game.user_id == current_user.id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    try:
        pdf_bytes = generate_worksheet_pdf(db, game_id)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="worksheet_{game.title}.pdf"'},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")
