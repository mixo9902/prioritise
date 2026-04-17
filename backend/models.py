import datetime
from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON, DateTime, Boolean
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    backlogs = relationship("Backlog", back_populates="owner")

class Backlog(Base):
    __tablename__ = "backlogs"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="backlogs")
    tasks = relationship("Task", back_populates="backlog", cascade="all, delete-orphan")

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String, default="NONE")

    updated_at = Column(
        DateTime,
        default=datetime.datetime.utcnow,
        onupdate=datetime.datetime.utcnow
    )

    use_rice = Column(Boolean, default=False)
    use_ice = Column(Boolean, default=False)
    use_kano = Column(Boolean, default=False)
    use_moscow = Column(Boolean, default=False)
    use_eisenhower = Column(Boolean, default=False)

    rice_data = Column(JSON, nullable=True)
    ice_data = Column(JSON, nullable=True)
    kano_data = Column(JSON, nullable=True)
    moscow_data = Column(JSON, nullable=True)
    eisenhower_data = Column(JSON, nullable=True)

    ice_score = Column(Float, nullable=True, index=True)
    rice_score = Column(Float, nullable=True, index=True)
    kano_priority = Column(String, nullable=True)
    moscow_priority = Column(String, nullable=True)
    eisenhower_quadrant = Column(String, nullable=True)

    backlog_id = Column(Integer, ForeignKey("backlogs.id"))
    backlog = relationship("Backlog", back_populates="tasks")