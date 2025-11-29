#!/usr/bin/env python3
"""
Detailed testing for Motivation Quotes API
Verifies all specific requirements from the review request
"""

import requests
import json
from datetime import datetime, timezone, timedelta
import uuid
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

BACKEND_URL = "https://tracker-rebrand.preview.emergentagent.com/api"

async def setup_test_user():
    """Create a test user and session for detailed testing"""
    client = AsyncIOMotorClient('mongodb://localhost:27017')
    db = client['habit_hero_db']
    
    # Create test user
    test_user_id = str(uuid.uuid4())
    test_email = f"detailed_test_{uuid.uuid4().hex[:8]}@example.com"
    
    user_data = {
        "id": test_user_id,
        "email": test_email,
        "name": "Detailed Test User",
        "picture": None,
        "goals": "Test detailed functionality",
        "problems": "Testing all features",
        "onboarding_complete": True,
        "level": 5,
        "xp": 250,
        "stats": {
            "strength": 25,
            "intellect": 30,
            "charisma": 20,
            "willpower": 35,
            "vitality": 15
        },
        "streak": 7,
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

def test_motivation_api_detailed():
    """Detailed test of Motivation Quotes API"""
    print("=" * 60)
    print("DETAILED MOTIVATION QUOTES API TESTING")
    print("=" * 60)
    
    # Setup session
    session_token, user_id = asyncio.run(setup_test_user())
    session = requests.Session()
    session.headers.update({"Authorization": f"Bearer {session_token}"})
    
    print(f"✅ Test user created with session: {session_token[:20]}...")
    
    # Test 1: GET all quotes
    print("\n1. Testing GET /api/motivation (all quotes)")
    response = session.get(f"{BACKEND_URL}/motivation")
    
    if response.status_code != 200:
        print(f"❌ FAIL: Expected 200, got {response.status_code}")
        return False
    
    data = response.json()
    quotes = data.get('quotes', [])
    total = data.get('total', 0)
    
    print(f"✅ Status: 200 OK")
    print(f"✅ Total quotes: {total}")
    
    # Verify count is 10
    if total != 10:
        print(f"❌ FAIL: Expected 10 quotes, got {total}")
        return False
    
    print(f"✅ Quote count verification: {total} quotes (expected 10)")
    
    # Test 2: Verify quote structure
    print("\n2. Testing quote structure")
    if quotes:
        sample_quote = quotes[0]
        required_fields = ['id', 'category', 'text', 'author']
        
        for field in required_fields:
            if field not in sample_quote:
                print(f"❌ FAIL: Missing required field '{field}'")
                return False
        
        print(f"✅ Quote structure valid")
        print(f"   Sample: {sample_quote}")
        
        # Verify author is Coach Shae
        if sample_quote.get('author') != 'Coach Shae':
            print(f"❌ FAIL: Expected author 'Coach Shae', got '{sample_quote.get('author')}'")
            return False
        
        print(f"✅ Author verification: {sample_quote.get('author')}")
    
    # Test 3: Category distribution
    print("\n3. Testing category distribution")
    categories = {}
    for quote in quotes:
        cat = quote.get('category')
        categories[cat] = categories.get(cat, 0) + 1
    
    expected_categories = {'health': 3, 'business': 4, 'mindset': 3}
    
    for cat, expected_count in expected_categories.items():
        actual_count = categories.get(cat, 0)
        if actual_count != expected_count:
            print(f"❌ FAIL: Category '{cat}' - expected {expected_count}, got {actual_count}")
            return False
        print(f"✅ Category '{cat}': {actual_count} quotes")
    
    # Test 4: Category filtering
    print("\n4. Testing category filtering")
    for category in ['health', 'business', 'mindset']:
        print(f"\n   Testing category: {category}")
        response = session.get(f"{BACKEND_URL}/motivation?category={category}")
        
        if response.status_code != 200:
            print(f"❌ FAIL: Category filter '{category}' returned {response.status_code}")
            return False
        
        cat_data = response.json()
        cat_quotes = cat_data.get('quotes', [])
        
        # Verify all quotes belong to the category
        for quote in cat_quotes:
            if quote.get('category') != category:
                print(f"❌ FAIL: Found quote with category '{quote.get('category')}' in '{category}' filter")
                return False
        
        expected_count = expected_categories[category]
        if len(cat_quotes) != expected_count:
            print(f"❌ FAIL: Category '{category}' filter returned {len(cat_quotes)} quotes, expected {expected_count}")
            return False
        
        print(f"   ✅ Category '{category}': {len(cat_quotes)} quotes (correct)")
    
    # Test 5: Authentication requirement
    print("\n5. Testing authentication requirement")
    unauth_session = requests.Session()
    response = unauth_session.get(f"{BACKEND_URL}/motivation")
    
    if response.status_code != 401:
        print(f"❌ FAIL: Unauthenticated request should return 401, got {response.status_code}")
        return False
    
    print(f"✅ Authentication required: 401 Unauthorized (correct)")
    
    # Test 6: Sample quote content verification
    print("\n6. Testing quote content quality")
    sample_quotes_by_category = {}
    for quote in quotes:
        cat = quote.get('category')
        if cat not in sample_quotes_by_category:
            sample_quotes_by_category[cat] = quote
    
    for category, quote in sample_quotes_by_category.items():
        text = quote.get('text', '')
        if len(text) < 20:  # Ensure quotes are substantial
            print(f"❌ FAIL: Quote in '{category}' category too short: '{text}'")
            return False
        
        # Check for masculine/motivational language
        motivational_words = ['weapon', 'sharpen', 'grind', 'fortress', 'empire', 'dominate', 'legends', 'fire']
        has_motivational = any(word in text.lower() for word in motivational_words)
        
        print(f"   ✅ {category}: '{text[:50]}...' ({'motivational' if has_motivational else 'standard'} tone)")
    
    print("\n" + "=" * 60)
    print("✅ ALL MOTIVATION API TESTS PASSED")
    print("=" * 60)
    
    return True

def test_auth_me_endpoint():
    """Test the /auth/me endpoint specifically"""
    print("\n7. Testing /auth/me endpoint")
    
    # Setup session
    session_token, user_id = asyncio.run(setup_test_user())
    session = requests.Session()
    session.headers.update({"Authorization": f"Bearer {session_token}"})
    
    response = session.get(f"{BACKEND_URL}/auth/me")
    
    if response.status_code != 200:
        print(f"❌ FAIL: /auth/me returned {response.status_code}")
        return False
    
    user_data = response.json()
    required_fields = ['id', 'email', 'name', 'level', 'xp', 'stats']
    
    for field in required_fields:
        if field not in user_data:
            print(f"❌ FAIL: /auth/me missing field '{field}'")
            return False
    
    print(f"✅ /auth/me endpoint working correctly")
    print(f"   User: {user_data.get('name')} (Level {user_data.get('level')})")
    
    return True

if __name__ == "__main__":
    success = test_motivation_api_detailed()
    auth_success = test_auth_me_endpoint()
    
    if success and auth_success:
        print("\n🎉 ALL DETAILED TESTS PASSED!")
    else:
        print("\n❌ SOME TESTS FAILED!")