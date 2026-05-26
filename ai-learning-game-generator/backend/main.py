from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, children, games, play, progress, export, settings, admin

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Kids Learning Game Generator",
    description="AI-Powered Educational Quiz Game Generator for Children",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(children.router)
app.include_router(games.router)
app.include_router(play.router)
app.include_router(progress.router)
app.include_router(export.router)
app.include_router(settings.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "AI Kids Learning Game Generator API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
