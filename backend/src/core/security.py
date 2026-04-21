from datetime import datetime, timedelta
from typing import Optional
import bcrypt
import jwt
from src.core.config import settings

def verify_password(plain_password: str, hashed_password: str) -> bool:
    pwd_bytes = plain_password.encode('utf-8')
    if len(pwd_bytes) > 71:
        pwd_bytes = pwd_bytes[:71]
        
    return bcrypt.checkpw(
        pwd_bytes, 
        hashed_password.encode('utf-8')
    )

def get_password_hash(password: str) -> str:
    # Ensure password isn't over 72 bytes before hashing
    pwd_bytes = password.encode('utf-8')
    if len(pwd_bytes) > 71:
        pwd_bytes = pwd_bytes[:71]
    
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def create_access_token(subject: str, expires_delta: Optional[timedelta] = None) -> str:
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt
