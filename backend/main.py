import models, schemas, auth_utils
from database import engine, get_db
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List
import datetime

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Prioritise API v1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- HELPERS ---

def get_user_task(task_id: int, db: Session, user_id: int):
    task = db.query(models.Task).join(models.Backlog).filter(
        models.Task.id == task_id,
        models.Backlog.user_id == user_id
    ).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found or access denied")
    return task


# --- AUTH ---

@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="User already exists")
    new_user = models.User(email=user_data.email, hashed_password=auth_utils.hash_password(user_data.password))
    db.add(new_user)
    db.commit()
    return {"message": "Success"}


@app.post("/auth/login", response_model=schemas.Token)
def login(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if not user or not auth_utils.verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"access_token": auth_utils.create_access_token(data={"sub": user.email}), "token_type": "bearer"}


@app.post("/auth/change-password")
def change_password(
        data: schemas.ChangePasswordRequest,
        db: Session = Depends(get_db),
        current_user: models.User = Depends(auth_utils.get_current_user)
):
    if not auth_utils.verify_password(data.oldPassword, current_user.hashed_password):
        raise HTTPException(
            status_code=400,
            detail="Поточний пароль введено неправильно"
        )

    current_user.hashed_password = auth_utils.hash_password(data.newPassword)
    db.commit()

    return {"status": "success", "message": "Password changed successfully"}


# --- BACKLOGS ---

@app.get("/backlogs", response_model=List[schemas.BacklogResponse])
def get_backlogs(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.Backlog).filter(models.Backlog.user_id == current_user.id).all()


@app.post("/backlogs", response_model=schemas.BacklogResponse)
def create_backlog(data: schemas.BacklogCreate, db: Session = Depends(get_db),
                   current_user: models.User = Depends(auth_utils.get_current_user)):
    new_backlog = models.Backlog(name=data.name, user_id=current_user.id)
    db.add(new_backlog)
    db.commit()
    db.refresh(new_backlog)
    return new_backlog


# --- TASKS ---

@app.get("/tasks/{backlog_id}", response_model=List[schemas.TaskResponse])
def get_tasks(backlog_id: int, db: Session = Depends(get_db),
              current_user: models.User = Depends(auth_utils.get_current_user)):
    backlog = db.query(models.Backlog).filter(models.Backlog.id == backlog_id,
                                              models.Backlog.user_id == current_user.id).first()
    if not backlog: raise HTTPException(status_code=403)
    return backlog.tasks


@app.post("/tasks", response_model=schemas.TaskResponse)
def add_task(data: schemas.TaskCreate, db: Session = Depends(get_db),
             current_user: models.User = Depends(auth_utils.get_current_user)):
    new_task = models.Task(**data.dict())
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task


# --- UNIVERSAL PRIORITIZATION ---

@app.patch("/tasks/{task_id}/prioritize", response_model=schemas.TaskResponse)
def prioritize_task(task_id: int, update: schemas.PriorityUpdate, db: Session = Depends(get_db),
                    current_user: models.User = Depends(auth_utils.get_current_user)):
    task = get_user_task(task_id, db, current_user.id)
    m = update.metrics

    if update.method_type == "ICE":
        task.ice_score = m.get('score') or (m['impact'] * m['confidence'] * m['ease'])
        task.ice_data, task.use_ice, task.status = m, True, "ICE"

    elif update.method_type == "RICE":
        effort = m['effort'] if m['effort'] > 0 else 0.1
        task.rice_score = round(m.get('score') or ((m['reach'] * m['impact'] * (m['confidence'] / 100)) / effort), 2)
        task.rice_data, task.use_rice, task.status = m, True, "RICE"

    elif update.method_type == "KANO":
        task.kano_priority = m.get('category')  # "Must-be", "Attractive", etc.
        task.kano_data, task.use_kano, task.status = m, True, "KANO"

    elif update.method_type == "MOSCOW":
        task.moscow_priority = m.get('label')  # "Must", "Should", etc.
        task.moscow_data, task.use_moscow, task.status = m, True, "MOSCOW"

    elif update.method_type == "EISENHOWER":
        task.eisenhower_quadrant = m.get('quadrant')  # 1, 2, 3, 4
        task.eisenhower_data, task.use_eisenhower, task.status = m, True, "EISENHOWER"

    task.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task


# --- SPECIFIC FRAMEWORK ENDPOINTS ---

@app.patch("/tasks/{task_id}/kano", response_model=schemas.TaskResponse)
def update_kano(task_id: int, data: schemas.KanoUpdate, db: Session = Depends(get_db),
                current_user: models.User = Depends(auth_utils.get_current_user)):
    task = get_user_task(task_id, db, current_user.id)
    task.kano_data = data.dict()
    task.kano_priority = data.category
    task.use_kano, task.status = True, "KANO"
    db.commit()
    return task


@app.patch("/tasks/{task_id}/moscow", response_model=schemas.TaskResponse)
def update_moscow(task_id: int, data: schemas.MoscowUpdate, db: Session = Depends(get_db),
                  current_user: models.User = Depends(auth_utils.get_current_user)):
    task = get_user_task(task_id, db, current_user.id)
    task.moscow_data = data.dict()
    task.moscow_priority = data.label
    task.use_moscow, task.status = True, "MOSCOW"
    db.commit()
    return task


@app.patch("/tasks/{task_id}/eisenhower", response_model=schemas.TaskResponse)
def update_eisenhower(task_id: int, data: schemas.EisenhowerUpdate, db: Session = Depends(get_db),
                      current_user: models.User = Depends(auth_utils.get_current_user)):
    task = get_user_task(task_id, db, current_user.id)
    task.eisenhower_data = data.dict()
    task.eisenhower_quadrant = data.quadrant
    task.use_eisenhower, task.status = True, "EISENHOWER"
    db.commit()
    return task


# --- DASHBOARD & FILTERS ---

@app.get("/stats/dashboard", response_model=schemas.DashboardResponse)
def get_dashboard(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    backlogs = db.query(models.Backlog).filter(models.Backlog.user_id == current_user.id).all()
    b_ids = [b.id for b in backlogs]

    tasks_query = db.query(models.Task).filter(models.Task.backlog_id.in_(b_ids))
    total = tasks_query.count()
    prioritized = tasks_query.filter(
        or_(models.Task.use_ice == True, models.Task.use_rice == True, models.Task.use_kano == True,
            models.Task.use_moscow == True, models.Task.use_eisenhower == True)).count()
    recent = tasks_query.order_by(models.Task.updated_at.desc()).limit(5).all()

    return {
        "stats": {"total_tasks": total, "prioritized": prioritized, "backlogs": len(backlogs)},
        "recent": [{"id": t.id, "title": t.title, "method": t.status, "date": t.updated_at.strftime("%Y-%m-%d")} for t
                   in recent],
        "user_email": current_user.email
    }


@app.get("/tasks/filter/{method}", response_model=List[schemas.TaskResponse])
def filter_tasks(method: str, db: Session = Depends(get_db),
                 current_user: models.User = Depends(auth_utils.get_current_user)):
    query = db.query(models.Task).join(models.Backlog).filter(models.Backlog.user_id == current_user.id)
    m = method.lower()
    if m == "ice":
        query = query.filter(models.Task.use_ice == True).order_by(models.Task.ice_score.desc())
    elif m == "rice":
        query = query.filter(models.Task.use_rice == True).order_by(models.Task.rice_score.desc())
    elif m == "kano":
        query = query.filter(models.Task.use_kano == True)
    elif m == "moscow":
        query = query.filter(models.Task.use_moscow == True)
    elif m == "eisenhower":
        query = query.filter(models.Task.use_eisenhower == True).order_by(models.Task.eisenhower_quadrant.asc())
    return query.all()


@app.patch("/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task_partial(
        task_id: int,
        update_data: dict,
        db: Session = Depends(get_db),
        current_user: models.User = Depends(auth_utils.get_current_user)
):
    task = get_user_task(task_id, db, current_user.id)

    for key, value in update_data.items():
        if hasattr(task, key):
            setattr(task, key, value)

    task.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task



if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)