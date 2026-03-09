# [PART 21] Security helpers: hashing & token creation/verification (with refresh token support and jti)
from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt, JWTError
from app.core.config import JWT_SECRET, JWT_ALGO
import uuid

pwd_ctx = CryptContext(schemes=['pbkdf2_sha256', 'bcrypt'], deprecated='auto')

def hash_password(password: str) -> str:
    return pwd_ctx.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_ctx.verify(plain, hashed)

def _make_jti():
    return str(uuid.uuid4())

def create_access_token(data: dict, expires_minutes: int = 60):
    to_encode = data.copy()
    to_encode['jti'] = _make_jti()
    expire = datetime.utcnow() + timedelta(minutes=expires_minutes)
    to_encode.update({'exp': expire, 'type': 'access'})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGO)

def create_refresh_token(data: dict, expires_days: int = 30):
    to_encode = data.copy()
    jti = _make_jti()
    to_encode['jti'] = jti
    expire = datetime.utcnow() + timedelta(days=expires_days)
    to_encode.update({'exp': expire, 'type': 'refresh'})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGO), jti

def decode_token(token: str):
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except JWTError:
        return None
