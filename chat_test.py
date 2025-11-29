#!/usr/bin/env python3
"""
Test the chat endpoint with mentor functionality
"""

import requests
import json
from datetime import datetime, timezone, timedelta
import uuid
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

BACKEND_URL = "https://tracker-rebrand.preview.emergentagent.com/api"

async def setup_test_user():
    """Create a test user and session for chat testing"""
    client = AsyncIOMotorClient('mongodb://localhost:27017')
    db = client['habit_hero_db']
    
    # Create test user
    test_user_id = str(uuid.uuid4())
    test_email = f"chat_test_{uuid.uuid4().hex[:8]}@example.com"
    
    user_data = {
        "id": test_user_id,
        "email": test_email,
        "name": "Chat Test User",
        "picture": None,
        "goals": "Build discipline and strength",
        "problems": "Lack of motivation and consistency",
        "onboarding_complete": True,
        "level": 3,
        "xp": 150,
        "stats": {
            "strength": 15,
            "intellect": 20,
            "charisma": 10,
            "willpower": 25,
            "vitality": 12
        },
        "streak": 5,
        "last_active": datetime.now(timezone.utc).strftime('%Y-%m-%d'),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_data)
    
    # Create session
    session_token = str(uuid.uuid4())
    expires_at = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
    
    session_data = {
        "id": str(uuid.uuid4()),
        "user_id": test_user_id,
        "session_token": session_token,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.user_sessions.insert_one(session_data)
    client.close()
    
    return session_token, test_user_id

def test_chat_functionality():
    """Test chat endpoint functionality"""
    print("=" * 60)
    print("TESTING CHAT ENDPOINT WITH MENTOR")
    print("=" * 60)
    
    # Setup session
    session_token, user_id = asyncio.run(setup_test_user())
    session = requests.Session()
    session.headers.update({"Authorization": f"Bearer {session_token}"})
    
    print(f"✅ Test user created with session: {session_token[:20]}...")
    
    # Test 1: Get initial chat history (should be empty)
    print("\n1. Testing GET /api/chat/history")
    response = session.get(f"{BACKEND_URL}/chat/history")
    
    if response.status_code != 200:
        print(f"❌ FAIL: Chat history returned {response.status_code}")
        return False
    
    history = response.json()
    print(f"✅ Chat history endpoint working - {len(history)} messages")
    
    # Test 2: Send a message to the mentor
    print("\n2. Testing POST /api/chat")
    test_message = "Hello Coach Shae, I need motivation to stay consistent with my workouts."
    
    chat_data = {"message": test_message}
    response = session.post(f"{BACKEND_URL}/chat", json=chat_data)
    
    if response.status_code != 200:
        print(f"❌ FAIL: Chat POST returned {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    chat_response = response.json()
    
    if 'response' not in chat_response:
        print(f"❌ FAIL: Chat response missing 'response' field")
        return False
    
    mentor_response = chat_response['response']
    print(f"✅ Chat POST working")
    print(f"   User message: {test_message}")
    print(f"   Mentor response: {mentor_response[:100]}...")
    
    # Test 3: Verify message was saved
    print("\n3. Testing message persistence")
    response = session.get(f"{BACKEND_URL}/chat/history")
    
    if response.status_code != 200:
        print(f"❌ FAIL: Chat history check returned {response.status_code}")
        return False
    
    updated_history = response.json()
    
    if len(updated_history) < 2:  # Should have user message + assistant response
        print(f"❌ FAIL: Expected at least 2 messages, got {len(updated_history)}")
        return False
    
    print(f"✅ Message persistence working - {len(updated_history)} messages in history")
    
    # Verify message structure
    for msg in updated_history:
        required_fields = ['id', 'user_id', 'role', 'content', 'created_at']
        for field in required_fields:
            if field not in msg:
                print(f"❌ FAIL: Message missing field '{field}'")
                return False
    
    print(f"✅ Message structure valid")
    
    # Test 4: Test another message to verify conversation flow
    print("\n4. Testing conversation continuity")
    follow_up_message = "What's the best way to build discipline?"
    
    chat_data = {"message": follow_up_message}
    response = session.post(f"{BACKEND_URL}/chat", json=chat_data)
    
    if response.status_code != 200:
        print(f"❌ FAIL: Follow-up chat returned {response.status_code}")
        return False
    
    follow_up_response = response.json()
    mentor_response_2 = follow_up_response['response']
    
    print(f"✅ Follow-up message working")
    print(f"   Follow-up response: {mentor_response_2[:100]}...")
    
    # Test 5: Verify final history count
    response = session.get(f"{BACKEND_URL}/chat/history")
    final_history = response.json()
    
    if len(final_history) < 4:  # Should have 2 user messages + 2 assistant responses
        print(f"❌ FAIL: Expected at least 4 messages, got {len(final_history)}")
        return False
    
    print(f"✅ Conversation flow working - {len(final_history)} total messages")
    
    print("\n" + "=" * 60)
    print("✅ ALL CHAT TESTS PASSED")
    print("=" * 60)
    
    return True

if __name__ == "__main__":
    success = test_chat_functionality()
    
    if success:
        print("\n🎉 CHAT FUNCTIONALITY WORKING!")
    else:
        print("\n❌ CHAT TESTS FAILED!")