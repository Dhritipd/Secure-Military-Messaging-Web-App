import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, Uuid
from src.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    public_key = Column(Text, nullable=False) # Store the serialized public key for E2EE
    created_at = Column(DateTime, default=datetime.utcnow)
