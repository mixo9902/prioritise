from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- Схеми для Користувача ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

# --- Схеми для Беклогу ---
class BacklogBase(BaseModel):
    name: str

class BacklogCreate(BaseModel):
    name: str

class BacklogResponse(BacklogBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

# --- Схеми для Задач ---
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    backlog_id: int

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    status: str
    backlog_id: int

    # Прапорці використання методів
    use_rice: bool = False
    use_ice: bool = False
    use_kano: bool = False
    use_moscow: bool = False
    use_eisenhower: bool = False

    # Складені дані метрик (JSON)
    rice_data: Optional[Dict[str, Any]] = None
    ice_data: Optional[Dict[str, Any]] = None
    kano_data: Optional[Dict[str, Any]] = None
    moscow_data: Optional[Dict[str, Any]] = None
    eisenhower_data: Optional[Dict[str, Any]] = None

    # --- НОВІ ПОЛЯ: Фінальні результати для сортування та відображення ---
    ice_score: Optional[float] = None
    rice_score: Optional[float] = None
    kano_priority: Optional[str] = None
    moscow_priority: Optional[str] = None
    eisenhower_quadrant: Optional[str] = None

    class Config:
        from_attributes = True

# --- Схеми для Пріоритезації (Input) ---

class PriorityUpdate(BaseModel):
    method_type: str  # "RICE", "ICE", "KANO", "MOSCOW", "EISENHOWER"
    metrics: Dict[str, Any]

class RiceUpdate(BaseModel):
    reach: int
    impact: int
    confidence: int
    effort: float

class IceUpdate(BaseModel):
    impact: int
    confidence: int
    ease: int

class KanoUpdate(BaseModel):
    functional: str
    dysfunctional: str
    category: str

class MoscowUpdate(BaseModel):
    label: str

class EisenhowerUpdate(BaseModel):
    quadrant: int
    urgent: bool
    important: bool

# --- Схеми для Dashboard ---

class DashboardStats(BaseModel):
    total_tasks: int
    prioritized: int
    backlogs: int

class RecentTask(BaseModel):
    id: int
    title: str
    method: str # Тут буде відображатися "ICE", "RICE" тощо
    date: str

class DashboardResponse(BaseModel):
    stats: DashboardStats
    recent: List[RecentTask]
    user_email: str

class ChangePasswordRequest(BaseModel):
    oldPassword: str
    newPassword: str