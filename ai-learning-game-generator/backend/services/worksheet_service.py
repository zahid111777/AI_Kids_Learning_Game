import json
import io
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from sqlalchemy.orm import Session
from models.game import Game
from models.question import Question


def generate_worksheet_pdf(db: Session, game_id: int) -> bytes:
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise ValueError("Game not found")

    questions = db.query(Question).filter(Question.game_id == game_id).order_by(Question.position).all()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.75 * inch, bottomMargin=0.75 * inch)

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "WorksheetTitle", parent=styles["Title"], fontSize=22, spaceAfter=12, alignment=TA_CENTER
    )
    subtitle_style = ParagraphStyle(
        "Subtitle", parent=styles["Normal"], fontSize=14, spaceAfter=20, alignment=TA_CENTER,
        textColor=colors.grey
    )
    question_style = ParagraphStyle(
        "Question", parent=styles["Normal"], fontSize=14, spaceAfter=6, leftIndent=20
    )
    option_style = ParagraphStyle(
        "Option", parent=styles["Normal"], fontSize=12, leftIndent=40, spaceAfter=4
    )
    answer_style = ParagraphStyle(
        "Answer", parent=styles["Normal"], fontSize=12, leftIndent=20, spaceAfter=8,
        textColor=colors.green
    )

    elements = []

    # Header
    elements.append(Paragraph(f"📝 {game.title}", title_style))
    elements.append(Paragraph(f"Subject: {game.subject.title()} | Topic: {game.topic.title()} | Difficulty: {game.difficulty.title()}", subtitle_style))
    elements.append(Paragraph("Name: _________________________ &nbsp;&nbsp;&nbsp; Date: _____________", styles["Normal"]))
    elements.append(Spacer(1, 20))

    # Questions
    for i, q in enumerate(questions):
        elements.append(Paragraph(f"<b>Q{i + 1}.</b> {q.question_text}", question_style))

        if q.question_type == "multiple_choice" and q.options:
            opts = json.loads(q.options)
            labels = ["A", "B", "C", "D"]
            for j, opt in enumerate(opts):
                elements.append(Paragraph(f"○ {labels[j]}) {opt}", option_style))

        elif q.question_type == "true_false":
            elements.append(Paragraph("○ True &nbsp;&nbsp;&nbsp;&nbsp; ○ False", option_style))

        elif q.question_type == "fill_blank":
            elements.append(Paragraph("Answer: _________________________________", option_style))

        elements.append(Spacer(1, 12))

    # Answer Key
    elements.append(PageBreak())
    elements.append(Paragraph("📋 Answer Key", title_style))
    elements.append(Spacer(1, 12))

    for i, q in enumerate(questions):
        elements.append(Paragraph(f"<b>Q{i + 1}:</b> {q.correct_answer}", answer_style))
        elements.append(Paragraph(f"<i>Explanation: {q.explanation}</i>", option_style))
        elements.append(Spacer(1, 6))

    doc.build(elements)
    return buffer.getvalue()
