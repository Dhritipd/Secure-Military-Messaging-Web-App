import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, Text, Boolean, ForeignKey, Uuid
from sqlalchemy.orm import relationship
from src.core.database import Base

class Message(Base):
    __tablename__ = "messages"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    sender_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    receiver_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Encrypted payload. Server never knows the true contents.
    encrypted_content = Column(Text, nullable=False)
    
    # Self destruct config
    self_destruct_time = Column(DateTime, nullable=True) # E.g., when it should expire after being read. Or duration.
    is_destroyed = Column(Boolean, default=False, nullable=False, index=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])
