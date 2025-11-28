# Auth Testing Playbook for Habit Hero

## Step 1: Create Test User & Session
```bash
mongosh --eval "
use('habit_hero_db');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  id: userId,
  email: 'test.user.' + Date.now() + '@example.com',
  name: 'Test Hero',
  picture: 'https://via.placeholder.com/150',
  goals: 'Build muscle and grow business',
  problems: 'Consistency and time management',
  onboarding_complete: true,
  level: 5,
  xp: 450,
  stats: {strength: 30, intellect: 25, charisma: 20, willpower: 15, vitality: 20},
  streak: 7,
  created_at: new Date().toISOString()
});
db.user_sessions.insertOne({
  id: 'session-' + Date.now(),
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(),
  created_at: new Date().toISOString()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Step 2: Test Backend API
```bash
# Test auth endpoint
curl -X GET "https://masculine-upgrade.preview.emergentagent.com/api/auth/me" \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"

# Test tasks endpoint
curl -X GET "https://masculine-upgrade.preview.emergentagent.com/api/tasks" \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"
```

## Step 3: Browser Testing
```javascript
await page.context.add_cookies([{
    "name": "session_token",
    "value": "YOUR_SESSION_TOKEN",
    "domain": "habit-hero-152.preview.emergentagent.com",
    "path": "/",
    "httpOnly": true,
    "secure": true,
    "sameSite": "None"
}]);
await page.goto("https://masculine-upgrade.preview.emergentagent.com");
```
