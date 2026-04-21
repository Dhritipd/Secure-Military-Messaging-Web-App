from src.core.database import Base
from src.models.user import User
from src.models.message import Message

# Make them available here for alembic to discover
__all__ = ["Base", "User", "Message"]
