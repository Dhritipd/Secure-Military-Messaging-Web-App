import socketio
import jwt
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.config import settings
from src.core.database import async_session_maker
from src.models.user import User

sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')

class ConnectionManager:
    def __init__(self):
        # Maps user_id (string) to a list of sid (session id)
        self.active_connections: dict[str, set[str]] = {}

    def connect_user(self, user_id: str, sid: str):
        if user_id not in self.active_connections:
            self.active_connections[user_id] = set()
        self.active_connections[user_id].add(sid)

    def disconnect_user(self, user_id: str, sid: str):
        if user_id in self.active_connections:
            self.active_connections[user_id].discard(sid)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    def get_user_sids(self, user_id: str) -> list[str]:
        return list(self.active_connections.get(user_id, []))

manager = ConnectionManager()

async def get_current_user_from_token(token: str) -> User | None:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id_str = payload.get("sub")
        if user_id_str is None:
            return None
        async with async_session_maker() as session:
            user = await session.get(User, user_id_str)
            return user
    except Exception:
        return None

@sio.event
async def connect(sid, environ, auth):
    if not auth or 'token' not in auth:
        raise socketio.exceptions.ConnectionRefusedError('Authentication required')
        
    token = auth['token']
    user = await get_current_user_from_token(token)
    
    if not user:
        raise socketio.exceptions.ConnectionRefusedError('Invalid token')
    
    # Store user_id directly on the socketio session
    await sio.save_session(sid, {'user_id': str(user.id)})
    manager.connect_user(str(user.id), sid)
    print(f"User {user.username} (ID: {user.id}) connected with SID: {sid}")

@sio.event
async def disconnect(sid):
    session = await sio.get_session(sid)
    if 'user_id' in session:
        user_id = session['user_id']
        manager.disconnect_user(user_id, sid)
        print(f"User ID: {user_id} disconnected (SID: {sid})")
        
@sio.event
async def message_destroyed(sid, data):
    """
    Called by recipient when local self-destruct timer finishes.
    data = {'message_id': '...'}
    For Phase 1, we just do placeholder logic or update DB directly.
    """
    session = await sio.get_session(sid)
    user_id = session.get('user_id')
    message_id = data.get('message_id')
    
    if not user_id or not message_id:
        return
        
    # TODO: Update DB `is_destroyed` flag to True
    print(f"Message {message_id} marked as destroyed by user {user_id}")
    # In future phases, here we would process the steganography ACK
