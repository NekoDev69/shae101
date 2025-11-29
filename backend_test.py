#!/usr/bin/env python3
"""
Backend API Testing for Habit Hero App
Tests all backend endpoints including the new Motivation Quotes API
"""

import requests
import json
import os
from datetime import datetime, timezone, timedelta
import uuid
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

# Load environment variables
BACKEND_URL = "https://shae-experience.preview.emergentagent.com/api"

class HabitHeroTester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.auth_token = None
        self.test_user_id = None
        
    def log(self, message, level="INFO"):
        """Log test messages with timestamp"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
        
    def test_root_endpoint(self):
        """Test the root API endpoint"""
        self.log("Testing root endpoint...")
        try:
            response = self.session.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                self.log(f"✅ Root endpoint working: {data}")
                return True
            else:
                self.log(f"❌ Root endpoint failed: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Root endpoint error: {str(e)}", "ERROR")
            return False
    
    async def create_test_user_and_session(self):
        """Create a test user and session directly in the database for testing"""
        self.log("Creating test user and session...")
        try:
            client = AsyncIOMotorClient('mongodb://localhost:27017')
            db = client['habit_hero_db']
            
            # Create test user
            test_user_id = str(uuid.uuid4())
            test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
            test_name = "Test User"
            
            user_data = {
                "id": test_user_id,
                "email": test_email,
                "name": test_name,
                "picture": None,
                "goals": "Test goals",
                "problems": "Test problems",
                "onboarding_complete": True,
                "level": 1,
                "xp": 0,
                "stats": {
                    "strength": 0,
                    "intellect": 0,
                    "charisma": 0,
                    "willpower": 0,
                    "vitality": 0
                },
                "streak": 0,
                "last_active": None,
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
            
            # Set session token for requests
            self.session.headers.update({"Authorization": f"Bearer {session_token}"})
            self.test_user_id = test_user_id
            
            client.close()
            
            self.log(f"✅ Created test user: {test_name} ({test_email})")
            self.log(f"✅ Created session token: {session_token[:20]}...")
            
            return True
            
        except Exception as e:
            self.log(f"❌ Test user creation error: {str(e)}", "ERROR")
            return False
    
    def create_test_session(self):
        """Create a test session for authentication"""
        self.log("Setting up authentication...")
        try:
            # First check if we already have a valid session
            response = self.session.get(f"{self.base_url}/auth/me")
            
            if response.status_code == 200:
                user_data = response.json()
                self.test_user_id = user_data.get('id')
                self.log(f"✅ Using existing session for user: {user_data.get('name', 'Unknown')}")
                return True
            elif response.status_code == 401:
                self.log("No existing session found, creating test user...")
                # Create test user and session
                return asyncio.run(self.create_test_user_and_session())
            else:
                self.log(f"❌ Auth check failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Session setup error: {str(e)}", "ERROR")
            return False
    
    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        self.log("Testing authentication endpoints...")
        
        # Test /auth/me endpoint
        try:
            response = self.session.get(f"{self.base_url}/auth/me")
            if response.status_code == 200:
                user_data = response.json()
                self.log(f"✅ Auth /me endpoint working: User {user_data.get('name', 'Unknown')}")
                return True
            elif response.status_code == 401:
                self.log("⚠️ Auth /me endpoint requires authentication (expected)")
                return True  # This is expected behavior
            else:
                self.log(f"❌ Auth /me endpoint failed: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Auth endpoint error: {str(e)}", "ERROR")
            return False
    
    def test_motivation_quotes_api(self):
        """Test the new Motivation Quotes API"""
        self.log("Testing Motivation Quotes API...")
        
        # Test getting all quotes
        try:
            response = self.session.get(f"{self.base_url}/motivation")
            
            if response.status_code == 401:
                self.log("❌ CRITICAL: Motivation API requires authentication but should be accessible")
                self.log("This is a critical issue - the motivation quotes should be available to authenticated users")
                return False
            elif response.status_code == 200:
                data = response.json()
                quotes = data.get('quotes', [])
                total = data.get('total', 0)
                
                self.log(f"✅ Motivation API working - Retrieved {total} quotes")
                
                # Verify structure and count
                if total != 10:
                    self.log(f"❌ Expected 10 quotes, got {total}", "ERROR")
                    return False
                
                # Check quote structure
                if quotes:
                    sample_quote = quotes[0]
                    required_fields = ['id', 'category', 'text', 'author']
                    for field in required_fields:
                        if field not in sample_quote:
                            self.log(f"❌ Quote missing required field: {field}", "ERROR")
                            return False
                    
                    self.log(f"✅ Quote structure valid: {sample_quote}")
                
                # Test category filtering
                categories = ['health', 'business', 'mindset']
                for category in categories:
                    cat_response = self.session.get(f"{self.base_url}/motivation?category={category}")
                    if cat_response.status_code == 200:
                        cat_data = cat_response.json()
                        cat_quotes = cat_data.get('quotes', [])
                        
                        # Verify all quotes are from the requested category
                        for quote in cat_quotes:
                            if quote.get('category') != category:
                                self.log(f"❌ Category filter failed: Expected {category}, got {quote.get('category')}", "ERROR")
                                return False
                        
                        self.log(f"✅ Category filter '{category}' working - {len(cat_quotes)} quotes")
                    else:
                        self.log(f"❌ Category filter '{category}' failed: {cat_response.status_code}", "ERROR")
                        return False
                
                return True
            else:
                self.log(f"❌ Motivation API failed: {response.status_code} - {response.text}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Motivation API error: {str(e)}", "ERROR")
            return False
    
    def test_tasks_endpoints(self):
        """Test tasks/quests endpoints"""
        self.log("Testing tasks endpoints...")
        
        try:
            # Test getting tasks
            response = self.session.get(f"{self.base_url}/tasks")
            
            if response.status_code == 401:
                self.log("⚠️ Tasks API requires authentication - cannot test without valid session")
                return False
            elif response.status_code == 200:
                tasks = response.json()
                self.log(f"✅ Tasks endpoint working - Retrieved {len(tasks)} tasks")
                return True
            else:
                self.log(f"❌ Tasks endpoint failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Tasks endpoint error: {str(e)}", "ERROR")
            return False
    
    def test_chat_endpoints(self):
        """Test chat endpoint with mentor"""
        self.log("Testing chat endpoints...")
        
        try:
            # Test getting chat history
            response = self.session.get(f"{self.base_url}/chat/history")
            
            if response.status_code == 401:
                self.log("⚠️ Chat API requires authentication - cannot test without valid session")
                return False
            elif response.status_code == 200:
                messages = response.json()
                self.log(f"✅ Chat history endpoint working - Retrieved {len(messages)} messages")
                return True
            else:
                self.log(f"❌ Chat history endpoint failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Chat endpoint error: {str(e)}", "ERROR")
            return False
    
    def test_journal_endpoints(self):
        """Test journal endpoints"""
        self.log("Testing journal endpoints...")
        
        try:
            # Test getting journal entries
            response = self.session.get(f"{self.base_url}/journal")
            
            if response.status_code == 401:
                self.log("⚠️ Journal API requires authentication - cannot test without valid session")
                return False
            elif response.status_code == 200:
                entries = response.json()
                self.log(f"✅ Journal endpoint working - Retrieved {len(entries)} entries")
                return True
            else:
                self.log(f"❌ Journal endpoint failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Journal endpoint error: {str(e)}", "ERROR")
            return False
    
    def test_skills_endpoints(self):
        """Test skills endpoints"""
        self.log("Testing skills endpoints...")
        
        try:
            response = self.session.get(f"{self.base_url}/skills")
            
            if response.status_code == 401:
                self.log("⚠️ Skills API requires authentication - cannot test without valid session")
                return False
            elif response.status_code == 200:
                skills = response.json()
                self.log(f"✅ Skills endpoint working - Retrieved {len(skills)} skills")
                return True
            else:
                self.log(f"❌ Skills endpoint failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Skills endpoint error: {str(e)}", "ERROR")
            return False
    
    def test_leaderboard_endpoint(self):
        """Test leaderboard endpoint (public)"""
        self.log("Testing leaderboard endpoint...")
        
        try:
            response = self.session.get(f"{self.base_url}/leaderboard")
            
            if response.status_code == 200:
                users = response.json()
                self.log(f"✅ Leaderboard endpoint working - Retrieved {len(users)} users")
                return True
            else:
                self.log(f"❌ Leaderboard endpoint failed: {response.status_code}", "ERROR")
                return False
                
        except Exception as e:
            self.log(f"❌ Leaderboard endpoint error: {str(e)}", "ERROR")
            return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        self.log("=" * 60)
        self.log("STARTING HABIT HERO BACKEND TESTS")
        self.log(f"Backend URL: {self.base_url}")
        self.log("=" * 60)
        
        results = {}
        
        # Test basic connectivity
        results['root_endpoint'] = self.test_root_endpoint()
        
        # Test authentication
        results['auth_endpoints'] = self.test_auth_endpoints()
        
        # Try to create session (may fail without proper OAuth)
        has_session = self.create_test_session()
        
        # Test all endpoints
        results['motivation_api'] = self.test_motivation_quotes_api()
        results['tasks_endpoints'] = self.test_tasks_endpoints()
        results['chat_endpoints'] = self.test_chat_endpoints()
        results['journal_endpoints'] = self.test_journal_endpoints()
        results['skills_endpoints'] = self.test_skills_endpoints()
        results['leaderboard_endpoint'] = self.test_leaderboard_endpoint()
        
        # Summary
        self.log("=" * 60)
        self.log("TEST RESULTS SUMMARY")
        self.log("=" * 60)
        
        passed = 0
        failed = 0
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            self.log(f"{test_name}: {status}")
            if result:
                passed += 1
            else:
                failed += 1
        
        self.log("=" * 60)
        self.log(f"TOTAL: {passed} passed, {failed} failed")
        
        if not has_session:
            self.log("⚠️ NOTE: Most tests require authentication. Some failures expected without valid session.")
        
        return results

if __name__ == "__main__":
    tester = HabitHeroTester()
    results = tester.run_all_tests()