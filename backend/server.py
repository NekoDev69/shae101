from fastapi import FastAPI, APIRouter, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# =========================
# MODELS
# =========================

class UserStats(BaseModel):
    strength: int = 0
    intellect: int = 0
    charisma: int = 0
    willpower: int = 0
    vitality: int = 0

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: Optional[str] = None
    goals: Optional[str] = None
    problems: Optional[str] = None
    onboarding_complete: bool = False
    level: int = 1
    xp: int = 0
    stats: UserStats = Field(default_factory=UserStats)
    streak: int = 0
    last_active: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UserSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Task(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    description: Optional[str] = None
    category: str  # health, business, mindset
    stat_type: str  # strength, intellect, charisma, willpower, vitality
    points: int = 10
    is_daily: bool = True
    completed_dates: List[str] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    stat_type: str
    points: int = 10
    is_daily: bool = True

class JournalEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    entry_type: str  # gratitude, mission, accomplishment, diary
    content: str
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime('%Y-%m-%d'))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class JournalCreate(BaseModel):
    entry_type: str
    content: str
    date: Optional[str] = None

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    role: str  # user or assistant
    content: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ChatRequest(BaseModel):
    message: str

class Skill(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    description: str
    category: str
    unlocked: bool = False
    required_stat: str
    required_level: int
    course_link: Optional[str] = None
    icon: str = "sword"

class OnboardingData(BaseModel):
    name: str
    goals: str
    problems: str

# =========================
# AUTH HELPERS
# =========================

async def get_current_user(request: Request) -> Optional[User]:
    # Check cookie first
    session_token = request.cookies.get("session_token")
    
    # Fallback to Authorization header
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header[7:]
    
    if not session_token:
        return None
    
    session = await db.user_sessions.find_one({"session_token": session_token})
    if not session:
        return None
    
    # Check expiry
    expires_at = datetime.fromisoformat(session["expires_at"].replace('Z', '+00:00'))
    if expires_at < datetime.now(timezone.utc):
        await db.user_sessions.delete_one({"session_token": session_token})
        return None
    
    user = await db.users.find_one({"id": session["user_id"]})
    if not user:
        return None
    
    return User(**{k: v for k, v in user.items() if k != '_id'})

# =========================
# AUTH ENDPOINTS
# =========================

@api_router.get("/auth/session")
async def process_session(request: Request, response: Response, session_id: str):
    """Process session_id from OAuth callback"""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            if resp.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            data = resp.json()
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": data["email"]})
        
        if existing_user:
            user_id = existing_user["id"]
        else:
            # Create new user
            new_user = User(
                email=data["email"],
                name=data["name"],
                picture=data.get("picture")
            )
            await db.users.insert_one(new_user.model_dump())
            user_id = new_user.id
            
            # Initialize default skills for new user
            await initialize_user_skills(user_id)
        
        # Create session
        session_token = data["session_token"]
        expires_at = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        
        session = UserSession(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at
        )
        await db.user_sessions.insert_one(session.model_dump())
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=7*24*60*60,
            path="/"
        )
        
        user = await db.users.find_one({"id": user_id})
        return {"user": {k: v for k, v in user.items() if k != '_id'}}
        
    except Exception as e:
        logger.error(f"Session processing error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out"}

# =========================
# USER ENDPOINTS
# =========================

@api_router.post("/users/onboarding")
async def complete_onboarding(request: Request, data: OnboardingData):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    await db.users.update_one(
        {"id": user.id},
        {"$set": {
            "name": data.name,
            "goals": data.goals,
            "problems": data.problems,
            "onboarding_complete": True
        }}
    )
    
    updated_user = await db.users.find_one({"id": user.id})
    return {k: v for k, v in updated_user.items() if k != '_id'}

@api_router.get("/users/stats")
async def get_user_stats(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user.model_dump()

# =========================
# TASK ENDPOINTS
# =========================

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    tasks = await db.tasks.find({"user_id": user.id}, {"_id": 0}).to_list(1000)
    return tasks

@api_router.post("/tasks", response_model=Task)
async def create_task(request: Request, task_data: TaskCreate):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    task = Task(
        user_id=user.id,
        **task_data.model_dump()
    )
    await db.tasks.insert_one(task.model_dump())
    return task

@api_router.post("/tasks/{task_id}/complete")
async def complete_task(request: Request, task_id: str):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    task = await db.tasks.find_one({"id": task_id, "user_id": user.id})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    
    if today in task.get("completed_dates", []):
        return {"message": "Already completed today", "task": task}
    
    # Add completion
    completed_dates = task.get("completed_dates", [])
    completed_dates.append(today)
    
    await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"completed_dates": completed_dates}}
    )
    
    # Update user stats and XP
    stat_type = task["stat_type"]
    points = task["points"]
    
    current_stats = user.stats.model_dump()
    current_stats[stat_type] = current_stats.get(stat_type, 0) + points
    
    new_xp = user.xp + points
    new_level = calculate_level(new_xp)
    
    # Calculate streak
    yesterday = (datetime.now(timezone.utc) - timedelta(days=1)).strftime('%Y-%m-%d')
    new_streak = user.streak + 1 if user.last_active == yesterday else 1
    
    await db.users.update_one(
        {"id": user.id},
        {"$set": {
            "stats": current_stats,
            "xp": new_xp,
            "level": new_level,
            "streak": new_streak,
            "last_active": today
        }}
    )
    
    # Check for skill unlocks
    await check_skill_unlocks(user.id)
    
    updated_task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    updated_user = await db.users.find_one({"id": user.id}, {"_id": 0})
    
    return {
        "message": f"+{points} {stat_type.upper()}!",
        "task": updated_task,
        "user": updated_user
    }

@api_router.delete("/tasks/{task_id}")
async def delete_task(request: Request, task_id: str):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    result = await db.tasks.delete_one({"id": task_id, "user_id": user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

def calculate_level(xp: int) -> int:
    """Calculate level based on XP (100 XP per level with scaling)"""
    level = 1
    xp_needed = 100
    remaining_xp = xp
    while remaining_xp >= xp_needed:
        remaining_xp -= xp_needed
        level += 1
        xp_needed = int(xp_needed * 1.2)  # 20% more XP each level
    return level

# =========================
# JOURNAL ENDPOINTS
# =========================

@api_router.get("/journal", response_model=List[JournalEntry])
async def get_journal_entries(request: Request, entry_type: Optional[str] = None, date: Optional[str] = None):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    query = {"user_id": user.id}
    if entry_type:
        query["entry_type"] = entry_type
    if date:
        query["date"] = date
    
    entries = await db.journal.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return entries

@api_router.post("/journal", response_model=JournalEntry)
async def create_journal_entry(request: Request, entry_data: JournalCreate):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    entry = JournalEntry(
        user_id=user.id,
        entry_type=entry_data.entry_type,
        content=entry_data.content,
        date=entry_data.date or datetime.now(timezone.utc).strftime('%Y-%m-%d')
    )
    await db.journal.insert_one(entry.model_dump())
    
    # Give XP for journaling
    await db.users.update_one(
        {"id": user.id},
        {"$inc": {"xp": 5}}
    )
    
    return entry

@api_router.delete("/journal/{entry_id}")
async def delete_journal_entry(request: Request, entry_id: str):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    result = await db.journal.delete_one({"id": entry_id, "user_id": user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    return {"message": "Entry deleted"}

# =========================
# AI MENTOR ENDPOINTS
# =========================

@api_router.get("/chat/history")
async def get_chat_history(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    messages = await db.chat_messages.find(
        {"user_id": user.id},
        {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    return messages

@api_router.post("/chat")
async def chat_with_mentor(request: Request, chat_request: ChatRequest):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Save user message
    user_msg = ChatMessage(
        user_id=user.id,
        role="user",
        content=chat_request.message
    )
    await db.chat_messages.insert_one(user_msg.model_dump())
    
    # Get chat history for context
    history = await db.chat_messages.find(
        {"user_id": user.id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(20)
    history.reverse()
    
    # Build context
    context = f"""You are Coach Shae, a professional lifestyle coach and mentor. You're helping {user.name} achieve their goals.

User's Goals: {user.goals or 'Not specified yet'}
User's Challenges: {user.problems or 'Not specified yet'}
User's Level: {user.level}
User's Stats: Strength {user.stats.strength}, Intellect {user.stats.intellect}, Charisma {user.stats.charisma}, Willpower {user.stats.willpower}, Vitality {user.stats.vitality}
Current Streak: {user.streak} days

You are motivational, direct, and hold users accountable. You celebrate wins but also push them to do better. Keep responses concise but impactful. Use occasional gaming/RPG metaphors since this is a gamified app."""
    
    try:
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=f"mentor_{user.id}",
            system_message=context
        ).with_model("openai", "gpt-4o")
        
        # Build conversation history
        for msg in history[-10:]:
            if msg["role"] == "user":
                await chat.send_message(UserMessage(text=msg["content"]))
        
        # Send current message
        response = await chat.send_message(UserMessage(text=chat_request.message))
        
        # Save assistant message
        assistant_msg = ChatMessage(
            user_id=user.id,
            role="assistant",
            content=response
        )
        await db.chat_messages.insert_one(assistant_msg.model_dump())
        
        return {"response": response, "message": assistant_msg.model_dump()}
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get response from mentor")

# =========================
# SKILLS ENDPOINTS
# =========================

async def initialize_user_skills(user_id: str):
    """Initialize default skills for a new user"""
    default_skills = [
        {"name": "Iron Will", "description": "Master of discipline and consistency", "category": "mindset", "required_stat": "willpower", "required_level": 50, "icon": "shield", "course_link": "#mindset-mastery"},
        {"name": "Marketing Sword", "description": "Cut through the noise with powerful marketing", "category": "business", "required_stat": "charisma", "required_level": 30, "icon": "sword", "course_link": "#marketing-course"},
        {"name": "Knowledge Tome", "description": "Endless wisdom at your fingertips", "category": "business", "required_stat": "intellect", "required_level": 40, "icon": "book", "course_link": "#knowledge-course"},
        {"name": "Titan's Strength", "description": "Physical prowess beyond limits", "category": "health", "required_stat": "strength", "required_level": 60, "icon": "dumbbell", "course_link": "#fitness-course"},
        {"name": "Life Force", "description": "Vitality and energy mastery", "category": "health", "required_stat": "vitality", "required_level": 35, "icon": "heart", "course_link": "#wellness-course"},
        {"name": "Silver Tongue", "description": "Influence and persuade with ease", "category": "business", "required_stat": "charisma", "required_level": 45, "icon": "mic", "course_link": "#communication-course"},
    ]
    
    for skill_data in default_skills:
        skill = Skill(user_id=user_id, **skill_data)
        await db.skills.insert_one(skill.model_dump())

async def check_skill_unlocks(user_id: str):
    """Check and unlock skills based on user stats"""
    user = await db.users.find_one({"id": user_id})
    if not user:
        return
    
    stats = user.get("stats", {})
    skills = await db.skills.find({"user_id": user_id, "unlocked": False}).to_list(100)
    
    for skill in skills:
        required_stat = skill["required_stat"]
        required_level = skill["required_level"]
        current_stat = stats.get(required_stat, 0)
        
        if current_stat >= required_level:
            await db.skills.update_one(
                {"id": skill["id"]},
                {"$set": {"unlocked": True}}
            )

@api_router.get("/skills")
async def get_skills(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    skills = await db.skills.find({"user_id": user.id}, {"_id": 0}).to_list(100)
    
    # If no skills, initialize them
    if not skills:
        await initialize_user_skills(user.id)
        skills = await db.skills.find({"user_id": user.id}, {"_id": 0}).to_list(100)
    
    return skills

# =========================
# LEADERBOARD ENDPOINT
# =========================

@api_router.get("/leaderboard")
async def get_leaderboard(limit: int = 20):
    users = await db.users.find(
        {"onboarding_complete": True},
        {"_id": 0, "id": 1, "name": 1, "level": 1, "xp": 1, "streak": 1, "picture": 1}
    ).sort("xp", -1).to_list(limit)
    return users

# =========================
# GRID/CALENDAR DATA
# =========================

@api_router.get("/grid-data")
async def get_grid_data(request: Request, year: int = None, month: int = None):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    now = datetime.now(timezone.utc)
    year = year or now.year
    month = month or now.month
    
    # Get all tasks for user
    tasks = await db.tasks.find({"user_id": user.id}, {"_id": 0}).to_list(1000)
    
    # Build grid data
    grid = {}
    for task in tasks:
        for date in task.get("completed_dates", []):
            if date.startswith(f"{year}-{month:02d}"):
                if date not in grid:
                    grid[date] = 0
                grid[date] += 1
    
    return {"year": year, "month": month, "data": grid}

# =========================
# MOTIVATIONAL QUOTES
# =========================

class MotivationalQuote(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    quote: str
    author: str = "Shae's Personal Library"
    category: Optional[str] = "general"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

async def initialize_quotes():
    """Initialize default motivational quotes if none exist"""
    count = await db.quotes.count_documents({})
    if count == 0:
        default_quotes = [
            {"quote": "Stop waiting for permission. You already have everything you need inside you.", "category": "action"},
            {"quote": "Comfort is the enemy of progress. Embrace the grind.", "category": "discipline"},
            {"quote": "Your excuses are just stories you tell yourself to avoid greatness.", "category": "accountability"},
            {"quote": "Every champion was once a contender who refused to give up.", "category": "perseverance"},
            {"quote": "The only person you should try to be better than is the person you were yesterday.", "category": "growth"},
            {"quote": "Success isn't owned. It's leased, and rent is due every day.", "category": "consistency"},
            {"quote": "Pain is temporary. Quitting lasts forever.", "category": "resilience"},
            {"quote": "You don't get what you wish for. You get what you work for.", "category": "action"},
            {"quote": "The difference between who you are and who you want to be is what you do.", "category": "action"},
            {"quote": "Discipline is choosing between what you want now and what you want most.", "category": "discipline"},
            {"quote": "Don't count the days. Make the days count.", "category": "productivity"},
            {"quote": "The only way to prove you're a good sport is to lose.", "category": "resilience"},
            {"quote": "Your life doesn't get better by chance. It gets better by change.", "category": "growth"},
            {"quote": "If it doesn't challenge you, it won't change you.", "category": "growth"},
            {"quote": "Be stronger than your strongest excuse.", "category": "accountability"},
            {"quote": "The body achieves what the mind believes.", "category": "mindset"},
            {"quote": "Make yourself proud.", "category": "motivation"},
            {"quote": "You're not here to be average. You're here to be awesome.", "category": "motivation"},
            {"quote": "Success is what comes after you stop making excuses.", "category": "accountability"},
            {"quote": "The only bad workout is the one that didn't happen.", "category": "action"},
        ]
        
        for quote_data in default_quotes:
            quote = MotivationalQuote(**quote_data)
            await db.quotes.insert_one(quote.model_dump())

@api_router.get("/quotes")
async def get_quotes(category: Optional[str] = None, limit: int = 20):
    """Get motivational quotes"""
    await initialize_quotes()
    
    query = {}
    if category:
        query["category"] = category
    
    quotes = await db.quotes.find(query, {"_id": 0}).to_list(limit)
    return quotes

@api_router.get("/quotes/random")
async def get_random_quote():
    """Get a random motivational quote"""
    await initialize_quotes()
    
    pipeline = [{"$sample": {"size": 1}}]
    quotes = await db.quotes.aggregate(pipeline).to_list(1)
    
    if quotes:
        quote = quotes[0]
        quote.pop("_id", None)
        return quote
    return {"quote": "Make today count.", "author": "Shae's Personal Library", "category": "general"}

# =========================
# ROOT ENDPOINT
# =========================

@api_router.get("/")
async def root():
    return {"message": "Self Accountability System API", "version": "1.0.0"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
