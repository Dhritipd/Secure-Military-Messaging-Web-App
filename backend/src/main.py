from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import socketio
from src.core.config import settings
from src.websocket.manager import sio
from src.api.auth import router as auth_router

app = FastAPI(title=settings.PROJECT_NAME)

app.include_router(auth_router, prefix="/api")

# CORS setup for REST API (Socket.IO handles its own CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

# Combine FastAPI and Socket.IO
socket_app = socketio.ASGIApp(sio, app)
