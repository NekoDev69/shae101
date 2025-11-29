import React, { useState, useEffect, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import * as htmlToImage from "html-to-image";
import {
  Sword, Shield, Book, Dumbbell, Heart, Mic, Trophy, Flame,
  Calendar, MessageCircle, Target, Scroll, Users, Settings,
  Send, Plus, X, ChevronRight, Star, Zap, Brain, Crown, Lock,
  Download, Share2, Sparkles, Award, TrendingUp, CheckCircle2,
  Circle, Trash2, Menu, LogOut
} from "lucide-react";

// Shadcn Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Coach avatar URL
const COACH_AVATAR = "https://customer-assets.emergentagent.com/job_habit-hero-152/artifacts/41zgagw1_image.png";
const COACH_AVATAR_ALT = "https://customer-assets.emergentagent.com/job_habit-hero-152/artifacts/qmih22gq_image.png";

// API helpers
const api = axios.create({
  baseURL: API,
  withCredentials: true
});

// ==========================================
// ONBOARDING CHAT COMPONENT
// ==========================================
const OnboardingChat = ({ onComplete, userName }) => {
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [userData, setUserData] = useState({ name: userName || "", goals: "", problems: "" });
  const [initialized, setInitialized] = useState(false);

  const chatFlow = [
    { text: "Listen up. I'm Coach Shae, and I don't deal with quitters. You're here to dominate, not dabble.", delay: 1500 },
    { text: "Before we forge your path to greatness, I need to know who I'm dealing with.", delay: 1500 },
    { text: "What's your name, warrior?", input: "name", delay: 1000 },
    { text: `{name}. Good. Now tell me—what are you building? What's the empire you're creating?`, input: "goals", delay: 1500 },
    { text: "I can see the fire. Now tell me straight—what obstacles are in your way? What's holding you back from total domination?", input: "problems", delay: 1500 },
    { text: "Perfect. I've got everything I need. Your weaknesses? We're turning them into weapons.", delay: 1500 },
    { text: "The war for your potential starts NOW. Let's conquer.", delay: 1500, final: true }
  ];

  const processMessage = useCallback((index) => {
    if (index >= chatFlow.length) return;
    
    setIsTyping(true);
    const step = chatFlow[index];
    const delay = step.delay || 1500;

    setTimeout(() => {
      let text = step.text;
      if (text.includes("{name}")) {
        text = text.replace("{name}", userData.name || "warrior");
      }
      
      setMessages(prev => [...prev, { role: "assistant", content: text }]);
      setIsTyping(false);
      
      if (step.final) {
        setTimeout(() => onComplete(userData), 2000);
      } else if (!step.input) {
        setTimeout(() => processMessage(index + 1), 500);
      }
      setCurrentStep(index);
    }, delay);
  }, [userData, onComplete]);

  useEffect(() => {
    if (!initialized) {
      setInitialized(true);
      processMessage(0);
    }
  }, [initialized, processMessage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const step = chatFlow[currentStep];
    if (!step?.input) return;

    setMessages(prev => [...prev, { role: "user", content: inputValue }]);
    setUserData(prev => ({ ...prev, [step.input]: inputValue }));
    setInputValue("");
    
    setTimeout(() => processMessage(currentStep + 1), 500);
  };

  const currentStepData = chatFlow[currentStep];

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <Card className="bg-[#16161f] border-[#2a2a3a] overflow-hidden">
          <CardHeader className="border-b border-[#2a2a3a] pb-4">
            <div className="flex items-center gap-4">
              <Avatar className="w-14 h-14 ring-2 ring-[#ff4500]">
                <AvatarImage src={COACH_AVATAR} alt="Coach Shae" />
                <AvatarFallback className="bg-[#ff4500] text-black">CS</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-[#f0f0f5] font-['Space_Grotesk']">Coach Shae</CardTitle>
                <CardDescription className="text-[#ff4500]">Your Personal Mentor</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px] p-4">
              <div className="space-y-4">
                <AnimatePresence>
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`chat-bubble ${msg.role}`}>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {isTyping && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={COACH_AVATAR} />
                    </Avatar>
                    <div className="typing-indicator bg-[#1c1c28] rounded-2xl">
                      <span></span><span></span><span></span>
                    </div>
                  </motion.div>
                )}
              </div>
            </ScrollArea>
            
            {currentStepData?.input && !isTyping && (
              <form onSubmit={handleSubmit} className="p-4 border-t border-[#2a2a3a]">
                <div className="flex gap-2">
                  <Input
                    data-testid={`onboarding-input-${currentStepData.input}`}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentStepData.input === 'name' ? 'Enter your name...' : 'Type your response...'}
                    className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5] focus:border-[#ff4500]"
                    autoFocus
                  />
                  <Button 
                    data-testid="onboarding-submit-btn"
                    type="submit" 
                    className="bg-[#ff4500] hover:bg-[#ff5722] text-black"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

// ==========================================
// LANDING PAGE
// ==========================================
const LandingPage = () => {
  const handleLogin = () => {
    const redirectUrl = `${window.location.origin}/dashboard`;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,212,255,0.1)_0%,_transparent_50%)]" />
      <div className="absolute top-20 left-20 w-72 h-72 bg-[#ff4500] opacity-5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#ff6b35] opacity-5 rounded-full blur-3xl" />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="flex justify-between items-center p-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff4500] to-[#ff6b35] flex items-center justify-center">
              <Sword className="w-6 h-6 text-black" />
            </div>
            <span className="text-2xl font-bold font-['Space_Grotesk'] text-[#f0f0f5]">Self Accountability System</span>
          </div>
          <Button 
            data-testid="login-btn"
            onClick={handleLogin}
            className="bg-transparent border border-[#2a2a3a] hover:border-[#ff4500] hover:bg-[#ff4500]/10 text-[#f0f0f5]"
          >
            Sign In
          </Button>
        </header>

        {/* Hero */}
        <main className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="bg-[#ff4500]/10 text-[#ff4500] border-[#ff4500]/30 mb-6">
                <Sparkles className="w-3 h-3 mr-1" /> Forge Your Dominance
              </Badge>
              <h1 className="text-5xl lg:text-6xl font-bold font-['Space_Grotesk'] text-[#f0f0f5] leading-tight mb-6">
                Build Your Empire.
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff4500] to-[#ff6b35]"> Destroy Weakness.</span>
              </h1>
              <p className="text-lg text-[#9494a8] mb-8 max-w-lg">
                Turn discipline into a weapon. AI-powered coaching meets RPG-level progression. 
                Stop making excuses. Start building the life you were meant to dominate.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  data-testid="start-journey-btn"
                  onClick={handleLogin}
                  className="bg-gradient-to-r from-[#ff4500] to-[#ff6b35] text-black font-semibold text-lg px-8 py-6 hover:opacity-90"
                >
                  Start Your Journey <ChevronRight className="ml-2" />
                </Button>
              </div>
              
              {/* Stats */}
              <div className="flex gap-8 mt-12">
                <div>
                  <div className="text-3xl font-bold text-[#ff4500] font-['Space_Grotesk']">10K+</div>
                  <div className="text-sm text-[#9494a8]">Heroes Leveling Up</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#ff6b35] font-['Space_Grotesk']">500K+</div>
                  <div className="text-sm text-[#9494a8]">Quests Completed</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#ffd700] font-['Space_Grotesk']">95%</div>
                  <div className="text-sm text-[#9494a8]">Success Rate</div>
                </div>
              </div>
            </motion.div>
            
            {/* Preview Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <Card className="bg-[#16161f] border-[#2a2a3a] p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#ff4500]/20 to-transparent rounded-bl-full" />
                
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="w-16 h-16 ring-2 ring-[#ffd700]">
                    <AvatarImage src={COACH_AVATAR_ALT} />
                    <AvatarFallback>SH</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Coach Shae</h3>
                    <p className="text-sm text-[#9494a8]">Your AI Mentor</p>
                  </div>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[#9494a8]">Level 12</span>
                    <span className="text-[#ff4500] font-semibold">2,450 XP</span>
                  </div>
                  <Progress value={65} className="h-2 bg-[#1c1c28]" />
                </div>
                
                <div className="grid grid-cols-5 gap-3">
                  {[
                    { icon: Dumbbell, label: "STR", value: 45, color: "#ff6b6b" },
                    { icon: Brain, label: "INT", value: 38, color: "#4dabf7" },
                    { icon: Star, label: "CHA", value: 32, color: "#ffd43b" },
                    { icon: Shield, label: "WIL", value: 28, color: "#a855f7" },
                    { icon: Heart, label: "VIT", value: 41, color: "#51cf66" },
                  ].map((stat, i) => (
                    <div key={i} className="text-center">
                      <div className="w-10 h-10 mx-auto mb-1 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                        <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                      </div>
                      <div className="text-xs text-[#9494a8]">{stat.label}</div>
                      <div className="text-sm font-bold" style={{ color: stat.color }}>{stat.value}</div>
                    </div>
                  ))}
                </div>
              </Card>
              
              {/* Floating elements */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-[#ffd700] text-black px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1"
              >
                <Flame className="w-4 h-4" /> 7 Day Streak
              </motion.div>
            </motion.div>
          </div>
          
          {/* Features */}
          <div className="mt-32">
            <h2 className="text-3xl font-bold text-center text-[#f0f0f5] font-['Space_Grotesk'] mb-12">Your Arsenal Awaits</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: Target, title: "Quest System", desc: "Daily missions that level up your stats and unlock rewards", color: "#ff4500" },
                { icon: MessageCircle, title: "AI Mentor", desc: "Personal guidance from Coach Shae powered by AI", color: "#ff6b35" },
                { icon: Trophy, title: "Leaderboards", desc: "Compete globally and climb the ranks", color: "#ffd700" },
                { icon: Scroll, title: "Digital Journal", desc: "Track gratitude, missions, and accomplishments", color: "#a855f7" },
                { icon: Sword, title: "Skill Tree", desc: "Unlock weapons and skills linked to courses", color: "#ff6b6b" },
                { icon: Share2, title: "Share Streaks", desc: "Generate shareable snapshots for social media", color: "#4dabf7" },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="bg-[#16161f] border-[#2a2a3a] p-6 h-full hover:border-[#ff4500]/50 cursor-pointer group">
                    <div className="w-12 h-12 rounded-lg mb-4 flex items-center justify-center" style={{ backgroundColor: `${feature.color}20` }}>
                      <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                    </div>
                    <h3 className="text-lg font-semibold text-[#f0f0f5] mb-2 group-hover:text-[#ff4500]">{feature.title}</h3>
                    <p className="text-[#9494a8] text-sm">{feature.desc}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// ==========================================
// MAIN DASHBOARD
// ==========================================
const Dashboard = ({ user, setUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [journal, setJournal] = useState([]);
  const [skills, setSkills] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [gridData, setGridData] = useState({});
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [tasksRes, journalRes, skillsRes, leaderboardRes, gridRes, chatRes] = await Promise.all([
          api.get("/tasks"),
          api.get("/journal"),
          api.get("/skills"),
          api.get("/leaderboard"),
          api.get("/grid-data"),
          api.get("/chat/history")
        ]);
        setTasks(tasksRes.data);
        setJournal(journalRes.data);
        setSkills(skillsRes.data);
        setLeaderboard(leaderboardRes.data);
        setGridData(gridRes.data.data || {});
        setChatHistory(chatRes.data);
      } catch (err) {
        console.error("Load error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const navItems = [
    { id: "dashboard", icon: Target, label: "Dashboard" },
    { id: "quests", icon: Sword, label: "Quests" },
    { id: "mentor", icon: MessageCircle, label: "AI Mentor" },
    { id: "motivation", icon: Flame, label: "Motivation" },
    { id: "journal", icon: Scroll, label: "Journal" },
    { id: "skills", icon: Award, label: "Skills" },
    { id: "leaderboard", icon: Trophy, label: "Leaderboard" },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-[#12121a] border-r border-[#2a2a3a] h-screen flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff4500] to-[#ff6b35] flex items-center justify-center">
            <Sword className="w-6 h-6 text-black" />
          </div>
          <span className="text-xl font-bold font-['Space_Grotesk'] text-[#f0f0f5]">Self Accountability System</span>
        </div>
      </div>
      
      <nav className="flex-1 px-4">
        {navItems.map((item) => (
          <div
            key={item.id}
            data-testid={`nav-${item.id}`}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </div>
        ))}
      </nav>
      
      <div className="p-4 border-t border-[#2a2a3a]">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user.picture} />
            <AvatarFallback className="bg-[#ff4500] text-black">{user.name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#f0f0f5] truncate">{user.name}</p>
            <p className="text-xs text-[#9494a8]">Level {user.level}</p>
          </div>
        </div>
        <Button 
          data-testid="logout-btn"
          variant="ghost" 
          className="w-full justify-start text-[#9494a8] hover:text-[#f0f0f5] hover:bg-[#1c1c28]"
          onClick={onLogout}
        >
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-[#ff4500] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-[#9494a8]">Loading your quest...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#12121a] border-b border-[#2a2a3a] p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff4500] to-[#ff6b35] flex items-center justify-center">
            <Sword className="w-4 h-4 text-black" />
          </div>
          <span className="text-lg font-bold font-['Space_Grotesk'] text-[#f0f0f5]">Self Accountability System</span>
        </div>
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6 text-[#f0f0f5]" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 bg-[#12121a] border-r border-[#2a2a3a]">
            <Sidebar />
          </SheetContent>
        </Sheet>
      </div>
      
      {/* Main Content */}
      <main className="flex-1 lg:ml-0 mt-16 lg:mt-0 overflow-auto">
        <div className="p-6 max-w-6xl mx-auto">
          {activeTab === "dashboard" && (
            <DashboardView 
              user={user} 
              tasks={tasks} 
              setTasks={setTasks}
              gridData={gridData}
              refreshUser={refreshUser}
            />
          )}
          {activeTab === "quests" && (
            <QuestsView 
              tasks={tasks} 
              setTasks={setTasks} 
              refreshUser={refreshUser}
              setGridData={setGridData}
            />
          )}
          {activeTab === "mentor" && (
            <MentorView 
              user={user} 
              chatHistory={chatHistory} 
              setChatHistory={setChatHistory}
            />
          )}
          {activeTab === "motivation" && (
            <MotivationView user={user} />
          )}
          {activeTab === "journal" && (
            <JournalView 
              journal={journal} 
              setJournal={setJournal}
            />
          )}
          {activeTab === "skills" && (
            <SkillsView skills={skills} user={user} />
          )}
          {activeTab === "leaderboard" && (
            <LeaderboardView leaderboard={leaderboard} user={user} />
          )}
        </div>
      </main>
    </div>
  );
};

// ==========================================
// DASHBOARD VIEW
// ==========================================
const DashboardView = ({ user, tasks, setTasks, gridData, refreshUser }) => {
  const today = new Date().toISOString().split('T')[0];
  const todaysTasks = tasks.filter(t => t.is_daily);
  const completedToday = todaysTasks.filter(t => t.completed_dates?.includes(today)).length;
  const snapshotRef = React.useRef(null);

  const xpForNextLevel = Math.floor(100 * Math.pow(1.2, user.level - 1));
  const currentLevelXp = user.xp - Math.floor(100 * (Math.pow(1.2, user.level - 1) - 1) / 0.2);
  const xpProgress = Math.min((currentLevelXp / xpForNextLevel) * 100, 100);

  const completeTask = async (taskId) => {
    try {
      const res = await api.post(`/tasks/${taskId}/complete`);
      toast.success(res.data.message, { icon: <Zap className="text-[#ffd700]" /> });
      setTasks(prev => prev.map(t => t.id === taskId ? res.data.task : t));
      refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to complete task");
    }
  };

  const generateSnapshot = async () => {
    if (!snapshotRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(snapshotRef.current, { quality: 0.95 });
      const link = document.createElement('a');
      link.download = `habit-hero-streak-${user.streak}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Snapshot downloaded!");
    } catch (err) {
      toast.error("Failed to generate snapshot");
    }
  };

  // Generate calendar grid
  const renderGrid = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    
    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-${i}`} className="grid-cell opacity-20" />);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const completions = gridData[dateStr] || 0;
      const isToday = day === now.getDate();
      
      let cellClass = "grid-cell";
      if (completions >= todaysTasks.length && todaysTasks.length > 0) {
        cellClass += " completed";
      } else if (completions > 0) {
        cellClass += " partial";
      } else if (new Date(dateStr) < now && !isToday) {
        cellClass += " missed";
      }
      
      cells.push(
        <div 
          key={day} 
          className={`${cellClass} ${isToday ? 'ring-2 ring-[#ff4500]' : ''}`}
          title={`${dateStr}: ${completions} tasks`}
        />
      );
    }
    
    return cells;
  };

  return (
    <div data-testid="dashboard-view" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">{user.name}, let's conquer today.</h1>
          <p className="text-[#9494a8]">Every rep counts. Every decision matters. Dominate.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button data-testid="share-snapshot-btn" className="bg-[#ff4500] hover:bg-[#ff5722] text-black">
              <Share2 className="w-4 h-4 mr-2" /> Share Streak
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#16161f] border-[#2a2a3a] max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#f0f0f5]">Share Your Progress</DialogTitle>
              <DialogDescription className="text-[#9494a8]">Download your streak snapshot to share on social media</DialogDescription>
            </DialogHeader>
            <div ref={snapshotRef} className="snapshot-container text-center">
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 mb-2">
                  <Sword className="w-6 h-6 text-[#ff4500]" />
                  <span className="text-xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Self Accountability System</span>
                </div>
              </div>
              <Avatar className="w-20 h-20 mx-auto mb-4 ring-2 ring-[#ffd700]">
                <AvatarImage src={user.picture} />
                <AvatarFallback className="bg-[#ff4500] text-black text-2xl">{user.name?.[0]}</AvatarFallback>
              </Avatar>
              <h3 className="text-xl font-bold text-[#f0f0f5] mb-1">{user.name}</h3>
              <p className="text-[#9494a8] mb-4">Level {user.level} Hero</p>
              <div className="flex justify-center gap-6 mb-4">
                <div className="text-center">
                  <Flame className="w-8 h-8 mx-auto text-[#ff6b6b] mb-1" />
                  <div className="text-2xl font-bold text-[#ffd700]">{user.streak}</div>
                  <div className="text-xs text-[#9494a8]">Day Streak</div>
                </div>
                <div className="text-center">
                  <Zap className="w-8 h-8 mx-auto text-[#ff4500] mb-1" />
                  <div className="text-2xl font-bold text-[#ff4500]">{user.xp}</div>
                  <div className="text-xs text-[#9494a8]">Total XP</div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={generateSnapshot} className="w-full bg-[#ff4500] hover:bg-[#ff5722] text-black">
                <Download className="w-4 h-4 mr-2" /> Download Snapshot
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#16161f] border-[#2a2a3a]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#ffd700]/20 flex items-center justify-center">
                <Crown className="w-6 h-6 text-[#ffd700]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f0f0f5]">{user.level}</p>
                <p className="text-sm text-[#9494a8]">Level</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#16161f] border-[#2a2a3a]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#ff4500]/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-[#ff4500]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f0f0f5]">{user.xp}</p>
                <p className="text-sm text-[#9494a8]">Total XP</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#16161f] border-[#2a2a3a]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#ff6b6b]/20 flex items-center justify-center">
                <Flame className="w-6 h-6 text-[#ff6b6b]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f0f0f5]">{user.streak}</p>
                <p className="text-sm text-[#9494a8]">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#16161f] border-[#2a2a3a]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#51cf66]/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#51cf66]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f0f0f5]">{completedToday}/{todaysTasks.length}</p>
                <p className="text-sm text-[#9494a8]">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* XP Progress */}
      <Card className="bg-[#16161f] border-[#2a2a3a]">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#9494a8]">Progress to Level {user.level + 1}</span>
            <span className="text-[#ff4500] font-semibold">{Math.floor(currentLevelXp)} / {xpForNextLevel} XP</span>
          </div>
          <div className="xp-bar">
            <motion.div 
              className="xp-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Character Stats */}
        <Card className="bg-[#16161f] border-[#2a2a3a]">
          <CardHeader>
            <CardTitle className="text-[#f0f0f5] font-['Space_Grotesk']">Character Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "strength", label: "Strength", icon: Dumbbell, color: "#ff6b6b" },
              { key: "intellect", label: "Intellect", icon: Brain, color: "#4dabf7" },
              { key: "charisma", label: "Charisma", icon: Star, color: "#ffd43b" },
              { key: "willpower", label: "Willpower", icon: Shield, color: "#a855f7" },
              { key: "vitality", label: "Vitality", icon: Heart, color: "#51cf66" },
            ].map((stat) => (
              <div key={stat.key} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-[#f0f0f5]">{stat.label}</span>
                    <span className="text-sm font-semibold" style={{ color: stat.color }}>{user.stats?.[stat.key] || 0}</span>
                  </div>
                  <Progress 
                    value={Math.min((user.stats?.[stat.key] || 0), 100)} 
                    className="h-2 bg-[#1c1c28]"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Today's Quests */}
        <Card className="bg-[#16161f] border-[#2a2a3a]">
          <CardHeader>
            <CardTitle className="text-[#f0f0f5] font-['Space_Grotesk']">Today's Quests</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              {todaysTasks.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 mx-auto text-[#5a5a6e] mb-3" />
                  <p className="text-[#9494a8]">No quests yet. Create your first quest!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todaysTasks.map((task) => {
                    const isCompleted = task.completed_dates?.includes(today);
                    return (
                      <div 
                        key={task.id}
                        data-testid={`task-${task.id}`}
                        className={`flex items-center gap-3 p-3 rounded-lg border ${isCompleted ? 'bg-[#ff4500]/10 border-[#ff4500]/30' : 'bg-[#1c1c28] border-[#2a2a3a]'}`}
                      >
                        <Checkbox
                          data-testid={`task-checkbox-${task.id}`}
                          checked={isCompleted}
                          onCheckedChange={() => !isCompleted && completeTask(task.id)}
                          disabled={isCompleted}
                          className="border-[#2a2a3a] data-[state=checked]:bg-[#ff4500] data-[state=checked]:border-[#ff4500]"
                        />
                        <div className="flex-1">
                          <p className={`font-medium ${isCompleted ? 'text-[#ff4500]' : 'text-[#f0f0f5]'}`}>{task.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className={`cat-${task.category} text-xs`}>{task.category}</Badge>
                            <span className="text-xs text-[#9494a8]">+{task.points} {task.stat_type}</span>
                          </div>
                        </div>
                        {isCompleted && <CheckCircle2 className="w-5 h-5 text-[#ff4500]" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Activity Grid */}
      <Card className="bg-[#16161f] border-[#2a2a3a]">
        <CardHeader>
          <CardTitle className="text-[#f0f0f5] font-['Space_Grotesk']">Activity Grid - {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs text-[#9494a8]">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {renderGrid()}
          </div>
          <div className="flex items-center justify-end gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#1c1c28] border border-[#2a2a3a]" />
              <span className="text-xs text-[#9494a8]">No activity</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#ff4500]/30 border border-[#ff4500]" />
              <span className="text-xs text-[#9494a8]">Partial</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#ff4500]" />
              <span className="text-xs text-[#9494a8]">Complete</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ==========================================
// QUESTS VIEW
// ==========================================
const QuestsView = ({ tasks, setTasks, refreshUser, setGridData }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    category: "health",
    stat_type: "strength",
    points: 10,
    is_daily: true
  });

  const today = new Date().toISOString().split('T')[0];

  const categoryStats = {
    health: ["strength", "vitality"],
    business: ["intellect", "charisma"],
    mindset: ["willpower", "intellect"]
  };

  const createTask = async () => {
    if (!newTask.title.trim()) {
      toast.error("Quest title is required");
      return;
    }
    try {
      const res = await api.post("/tasks", newTask);
      setTasks(prev => [...prev, res.data]);
      setIsCreating(false);
      setNewTask({ title: "", description: "", category: "health", stat_type: "strength", points: 10, is_daily: true });
      toast.success("Quest created!");
    } catch (err) {
      toast.error("Failed to create quest");
    }
  };

  const completeTask = async (taskId) => {
    try {
      const res = await api.post(`/tasks/${taskId}/complete`);
      toast.success(res.data.message, { icon: <Zap className="text-[#ffd700]" /> });
      setTasks(prev => prev.map(t => t.id === taskId ? res.data.task : t));
      refreshUser();
      // Refresh grid data
      const gridRes = await api.get("/grid-data");
      setGridData(gridRes.data.data || {});
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to complete quest");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      toast.success("Quest deleted");
    } catch (err) {
      toast.error("Failed to delete quest");
    }
  };

  return (
    <div data-testid="quests-view" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Battle Commands</h1>
          <p className="text-[#9494a8]">Execute your missions. Crush your targets. Level up or fall behind.</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button data-testid="create-quest-btn" className="bg-[#ff4500] hover:bg-[#ff5722] text-black">
              <Plus className="w-4 h-4 mr-2" /> New Quest
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#16161f] border-[#2a2a3a]">
            <DialogHeader>
              <DialogTitle className="text-[#f0f0f5]">Create New Quest</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#9494a8] mb-1 block">Quest Title</label>
                <Input
                  data-testid="quest-title-input"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g., Morning Workout"
                  className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5]"
                />
              </div>
              <div>
                <label className="text-sm text-[#9494a8] mb-1 block">Description (optional)</label>
                <Textarea
                  data-testid="quest-description-input"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Add details about your quest..."
                  className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[#9494a8] mb-1 block">Category</label>
                  <Select 
                    value={newTask.category} 
                    onValueChange={(v) => setNewTask({ ...newTask, category: v, stat_type: categoryStats[v][0] })}
                  >
                    <SelectTrigger data-testid="quest-category-select" className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1c1c28] border-[#2a2a3a]">
                      <SelectItem value="health">Health</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="mindset">Mindset</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-[#9494a8] mb-1 block">Stat Boost</label>
                  <Select 
                    value={newTask.stat_type} 
                    onValueChange={(v) => setNewTask({ ...newTask, stat_type: v })}
                  >
                    <SelectTrigger data-testid="quest-stat-select" className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1c1c28] border-[#2a2a3a]">
                      <SelectItem value="strength">Strength</SelectItem>
                      <SelectItem value="intellect">Intellect</SelectItem>
                      <SelectItem value="charisma">Charisma</SelectItem>
                      <SelectItem value="willpower">Willpower</SelectItem>
                      <SelectItem value="vitality">Vitality</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm text-[#9494a8] mb-1 block">Points: {newTask.points}</label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={newTask.points}
                  onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) })}
                  className="w-full accent-[#ff4500]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-[#2a2a3a] text-[#9494a8]">
                Cancel
              </Button>
              <Button data-testid="save-quest-btn" onClick={createTask} className="bg-[#ff4500] hover:bg-[#ff5722] text-black">
                Create Quest
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-[#16161f] border border-[#2a2a3a]">
          <TabsTrigger value="all" className="data-[state=active]:bg-[#ff4500] data-[state=active]:text-black">All</TabsTrigger>
          <TabsTrigger value="health" className="data-[state=active]:bg-[#51cf66] data-[state=active]:text-black">Health</TabsTrigger>
          <TabsTrigger value="business" className="data-[state=active]:bg-[#4dabf7] data-[state=active]:text-black">Business</TabsTrigger>
          <TabsTrigger value="mindset" className="data-[state=active]:bg-[#a855f7] data-[state=active]:text-black">Mindset</TabsTrigger>
        </TabsList>
        
        {["all", "health", "business", "mindset"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {tasks
                .filter(t => tab === "all" || t.category === tab)
                .map((task) => {
                  const isCompleted = task.completed_dates?.includes(today);
                  const statColors = {
                    strength: "#ff6b6b",
                    intellect: "#4dabf7",
                    charisma: "#ffd43b",
                    willpower: "#a855f7",
                    vitality: "#51cf66"
                  };
                  
                  return (
                    <Card 
                      key={task.id}
                      data-testid={`quest-card-${task.id}`}
                      className={`bg-[#16161f] border-[#2a2a3a] ${isCompleted ? 'border-[#ff4500] glow-cyan' : ''}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <Badge variant="outline" className={`cat-${task.category}`}>{task.category}</Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-[#5a5a6e] hover:text-[#ff4757]"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <h3 className={`text-lg font-semibold mb-2 ${isCompleted ? 'text-[#ff4500]' : 'text-[#f0f0f5]'}`}>
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-sm text-[#9494a8] mb-3">{task.description}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold" style={{ color: statColors[task.stat_type] }}>
                              +{task.points} {task.stat_type}
                            </span>
                          </div>
                          {isCompleted ? (
                            <Badge className="bg-[#ff4500]/20 text-[#ff4500] border-[#ff4500]">
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Done
                            </Badge>
                          ) : (
                            <Button
                              data-testid={`complete-quest-${task.id}`}
                              size="sm"
                              className="bg-[#ff4500] hover:bg-[#ff5722] text-black"
                              onClick={() => completeTask(task.id)}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
            {tasks.filter(t => tab === "all" || t.category === tab).length === 0 && (
              <div className="text-center py-12">
                <Target className="w-16 h-16 mx-auto text-[#5a5a6e] mb-4" />
                <p className="text-[#9494a8]">No quests in this category yet. Create your first one!</p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

// ==========================================
// AI MENTOR VIEW
// ==========================================
const MentorView = ({ user, chatHistory, setChatHistory }) => {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = React.useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const sendMessage = async () => {
    if (!message.trim() || isLoading) return;
    
    const userMsg = { role: "user", content: message, created_at: new Date().toISOString() };
    setChatHistory(prev => [...prev, userMsg]);
    setMessage("");
    setIsLoading(true);
    
    try {
      const res = await api.post("/chat", { message: message });
      setChatHistory(prev => [...prev, res.data.message]);
    } catch (err) {
      toast.error("Failed to get response from Coach Shae");
      setChatHistory(prev => prev.filter(m => m !== userMsg));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div data-testid="mentor-view" className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center gap-4 mb-6">
        <Avatar className="w-14 h-14 ring-2 ring-[#ff4500]">
          <AvatarImage src={COACH_AVATAR} alt="Coach Shae" />
          <AvatarFallback className="bg-[#ff4500] text-black">CS</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Coach Shae</h1>
          <p className="text-[#9494a8]">Your AI-Powered Mentor</p>
        </div>
      </div>
      
      <Card className="flex-1 bg-[#16161f] border-[#2a2a3a] flex flex-col overflow-hidden">
        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Avatar className="w-24 h-24 ring-4 ring-[#ff4500] mb-6">
                <AvatarImage src={COACH_AVATAR} />
              </Avatar>
              <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">{user.name}. Ready to level up?</h2>
              <p className="text-[#9494a8] max-w-md">
                I'm Coach Shae. I don't do excuses—I do results. Ask me anything about crushing your goals, 
                staying disciplined, or dominating your competition. Let's talk strategy.
              </p>
              <div className="flex flex-wrap gap-2 mt-6 justify-center">
                {["How do I stay disciplined?", "Push me harder", "What's my next move?"].map((prompt, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="border-[#2a2a3a] text-[#9494a8] hover:border-[#ff4500] hover:text-[#ff4500]"
                    onClick={() => setMessage(prompt)}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <Avatar className="w-8 h-8 mr-2">
                      <AvatarImage src={COACH_AVATAR} />
                    </Avatar>
                  )}
                  <div className={`chat-bubble ${msg.role}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={COACH_AVATAR} />
                  </Avatar>
                  <div className="typing-indicator bg-[#1c1c28] rounded-2xl">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
        
        <div className="p-4 border-t border-[#2a2a3a]">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
            <Input
              data-testid="mentor-chat-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask Coach Shae anything..."
              className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5] focus:border-[#ff4500]"
              disabled={isLoading}
            />
            <Button 
              data-testid="mentor-send-btn"
              type="submit" 
              className="bg-[#ff4500] hover:bg-[#ff5722] text-black"
              disabled={isLoading || !message.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
};

// ==========================================
// JOURNAL VIEW
// ==========================================

// ==========================================
// MOTIVATION VIEW
// ==========================================
const MotivationView = ({ user }) => {
  const [quotes, setQuotes] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [dailyQuote, setDailyQuote] = useState(null);

  useEffect(() => {
    const loadQuotes = async () => {
      try {
        const res = await api.get("/motivation");
        setQuotes(res.data.quotes);
        // Set random daily quote
        if (res.data.quotes.length > 0) {
          const randomQuote = res.data.quotes[Math.floor(Math.random() * res.data.quotes.length)];
          setDailyQuote(randomQuote);
        }
      } catch (err) {
        console.error("Failed to load quotes:", err);
        toast.error("Failed to load motivation quotes");
      } finally {
        setLoading(false);
      }
    };
    loadQuotes();
  }, []);

  const categories = [
    { id: "all", label: "All Weapons", icon: Sword, color: "#ff4500" },
    { id: "health", label: "Physical", icon: Dumbbell, color: "#ff6b6b" },
    { id: "business", label: "Empire", icon: Trophy, color: "#4dabf7" },
    { id: "mindset", label: "Mental", icon: Brain, color: "#a855f7" },
  ];

  const filteredQuotes = activeCategory === "all" 
    ? quotes 
    : quotes.filter(q => q.category === activeCategory);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-16 h-16 rounded-full border-4 border-[#ff4500] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="motivation-view" className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Shae's Arsenal</h1>
        <p className="text-[#9494a8]">Forged from experience. Built for warriors.</p>
      </div>

      {/* Daily Quote Hero */}
      {dailyQuote && (
        <Card className="bg-gradient-to-br from-[#16161f] to-[#1c1c28] border-[#ff4500] border-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff4500] opacity-5 rounded-full blur-3xl" />
          <CardContent className="p-8 relative z-10">
            <Badge className="bg-[#ff4500]/20 text-[#ff4500] border-[#ff4500] mb-4">
              <Sparkles className="w-3 h-3 mr-1" /> Daily Power
            </Badge>
            <blockquote className="text-2xl font-bold text-[#f0f0f5] mb-4 leading-relaxed font-['Space_Grotesk']">
              "{dailyQuote.text}"
            </blockquote>
            <div className="flex items-center justify-between">
              <p className="text-[#ff4500] font-semibold">— {dailyQuote.author}</p>
              <Badge variant="outline" className={`cat-${dailyQuote.category}`}>
                {dailyQuote.category}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category Filter */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const count = cat.id === "all" ? quotes.length : quotes.filter(q => q.category === cat.id).length;
          return (
            <Card
              key={cat.id}
              className={`bg-[#16161f] border-[#2a2a3a] cursor-pointer transition-all hover:border-[#ff4500]/50 ${
                activeCategory === cat.id ? 'border-[#ff4500] shadow-lg shadow-[#ff4500]/20' : ''
              }`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${cat.color}20` }}
                >
                  <cat.icon className="w-6 h-6" style={{ color: cat.color }} />
                </div>
                <div>
                  <p className="text-sm text-[#9494a8]">{cat.label}</p>
                  <p className="text-xl font-bold text-[#f0f0f5]">{count}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quotes Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredQuotes.map((quote, index) => {
          const categoryColor = 
            quote.category === "health" ? "#ff6b6b" :
            quote.category === "business" ? "#4dabf7" :
            "#a855f7";
          
          return (
            <motion.div
              key={quote.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="bg-[#16161f] border-[#2a2a3a] h-full hover:border-[#ff4500]/30 transition-all group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div 
                      className="w-3 h-full min-h-[100px] rounded-full"
                      style={{ backgroundColor: categoryColor }}
                    />
                    <div className="flex-1">
                      <Badge variant="outline" className={`cat-${quote.category} mb-3`}>
                        {quote.category}
                      </Badge>
                      <blockquote className="text-lg text-[#f0f0f5] font-medium leading-relaxed mb-4 group-hover:text-[#ff4500] transition-colors">
                        "{quote.text}"
                      </blockquote>
                      <p className="text-sm text-[#9494a8]">— {quote.author}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredQuotes.length === 0 && (
        <div className="text-center py-12">
          <Flame className="w-16 h-16 mx-auto text-[#5a5a6e] mb-4" />
          <p className="text-[#9494a8]">No quotes in this category yet.</p>
        </div>
      )}
    </div>
  );
};

const JournalView = ({ journal, setJournal }) => {
  const [activeType, setActiveType] = useState("all");
  const [isCreating, setIsCreating] = useState(false);
  const [newEntry, setNewEntry] = useState({ entry_type: "gratitude", content: "" });

  const entryTypes = [
    { id: "gratitude", label: "Gratitude", icon: Star, color: "#ffd43b" },
    { id: "mission", label: "Daily Mission", icon: Target, color: "#ff4500" },
    { id: "accomplishment", label: "Accomplishment", icon: Trophy, color: "#00ff88" },
    { id: "diary", label: "Diary", icon: Scroll, color: "#a855f7" },
  ];

  const createEntry = async () => {
    if (!newEntry.content.trim()) {
      toast.error("Entry content is required");
      return;
    }
    try {
      const res = await api.post("/journal", newEntry);
      setJournal(prev => [res.data, ...prev]);
      setIsCreating(false);
      setNewEntry({ entry_type: "gratitude", content: "" });
      toast.success("+5 XP for journaling!", { icon: <Sparkles className="text-[#ffd700]" /> });
    } catch (err) {
      toast.error("Failed to create entry");
    }
  };

  const deleteEntry = async (entryId) => {
    try {
      await api.delete(`/journal/${entryId}`);
      setJournal(prev => prev.filter(e => e.id !== entryId));
      toast.success("Entry deleted");
    } catch (err) {
      toast.error("Failed to delete entry");
    }
  };

  const filteredJournal = activeType === "all" ? journal : journal.filter(e => e.entry_type === activeType);

  return (
    <div data-testid="journal-view" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Digital Journal</h1>
          <p className="text-[#9494a8]">Reflect, plan, and celebrate your journey</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button data-testid="create-journal-btn" className="bg-[#ff4500] hover:bg-[#ff5722] text-black">
              <Plus className="w-4 h-4 mr-2" /> New Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#16161f] border-[#2a2a3a]">
            <DialogHeader>
              <DialogTitle className="text-[#f0f0f5]">Create Journal Entry</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#9494a8] mb-2 block">Entry Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {entryTypes.map((type) => (
                    <Button
                      key={type.id}
                      type="button"
                      variant="outline"
                      className={`justify-start ${newEntry.entry_type === type.id ? 'border-[#ff4500] bg-[#ff4500]/10' : 'border-[#2a2a3a]'}`}
                      onClick={() => setNewEntry({ ...newEntry, entry_type: type.id })}
                    >
                      <type.icon className="w-4 h-4 mr-2" style={{ color: type.color }} />
                      <span className="text-[#f0f0f5]">{type.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-[#9494a8] mb-1 block">Content</label>
                <Textarea
                  data-testid="journal-content-input"
                  value={newEntry.content}
                  onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                  placeholder={newEntry.entry_type === 'gratitude' ? "What are you grateful for today?" : 
                    newEntry.entry_type === 'mission' ? "What's your mission for today?" :
                    newEntry.entry_type === 'accomplishment' ? "What did you accomplish?" : "Write your thoughts..."}
                  className="bg-[#1c1c28] border-[#2a2a3a] text-[#f0f0f5] min-h-[150px]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-[#2a2a3a] text-[#9494a8]">
                Cancel
              </Button>
              <Button data-testid="save-journal-btn" onClick={createEntry} className="bg-[#ff4500] hover:bg-[#ff5722] text-black">
                Save Entry
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Entry Types */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {entryTypes.map((type) => {
          const count = journal.filter(e => e.entry_type === type.id).length;
          return (
            <Card 
              key={type.id}
              className={`bg-[#16161f] border-[#2a2a3a] cursor-pointer hover:border-[#ff4500]/50 ${activeType === type.id ? 'border-[#ff4500]' : ''}`}
              onClick={() => setActiveType(activeType === type.id ? "all" : type.id)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${type.color}20` }}>
                  <type.icon className="w-5 h-5" style={{ color: type.color }} />
                </div>
                <div>
                  <p className="text-sm text-[#9494a8]">{type.label}</p>
                  <p className="text-xl font-bold text-[#f0f0f5]">{count}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Journal Entries */}
      <div className="space-y-4">
        {filteredJournal.length === 0 ? (
          <div className="text-center py-12">
            <Scroll className="w-16 h-16 mx-auto text-[#5a5a6e] mb-4" />
            <p className="text-[#9494a8]">No entries yet. Start journaling to earn XP!</p>
          </div>
        ) : (
          filteredJournal.map((entry) => {
            const type = entryTypes.find(t => t.id === entry.entry_type);
            return (
              <Card key={entry.id} className="bg-[#16161f] border-[#2a2a3a]">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`journal-type journal-${entry.entry_type}`}>
                        {type?.label}
                      </span>
                      <span className="text-sm text-[#5a5a6e]">{entry.date}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#5a5a6e] hover:text-[#ff4757]"
                      onClick={() => deleteEntry(entry.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-[#f0f0f5] whitespace-pre-wrap">{entry.content}</p>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

// ==========================================
// SKILLS VIEW
// ==========================================
const SkillsView = ({ skills, user }) => {
  const skillIcons = {
    sword: Sword,
    shield: Shield,
    book: Book,
    dumbbell: Dumbbell,
    heart: Heart,
    mic: Mic,
  };

  const categoryColors = {
    health: "#51cf66",
    business: "#4dabf7",
    mindset: "#a855f7",
  };

  return (
    <div data-testid="skills-view" className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Skill Arsenal</h1>
        <p className="text-[#9494a8]">Unlock powerful skills by leveling up your stats</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {skills.map((skill) => {
          const Icon = skillIcons[skill.icon] || Sword;
          const color = categoryColors[skill.category];
          const currentStat = user.stats?.[skill.required_stat] || 0;
          const progress = Math.min((currentStat / skill.required_level) * 100, 100);
          
          return (
            <Card 
              key={skill.id}
              className={`skill-card ${skill.unlocked ? 'unlocked' : 'locked'}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                    <Icon className="w-7 h-7" style={{ color: skill.unlocked ? color : '#5a5a6e' }} />
                  </div>
                  {skill.unlocked ? (
                    <Badge className="bg-[#ffd700]/20 text-[#ffd700] border-[#ffd700]">
                      <Sparkles className="w-3 h-3 mr-1" /> Unlocked
                    </Badge>
                  ) : (
                    <Lock className="w-5 h-5 text-[#5a5a6e]" />
                  )}
                </div>
                
                <h3 className={`text-lg font-bold mb-1 ${skill.unlocked ? 'text-[#f0f0f5]' : 'text-[#9494a8]'}`}>
                  {skill.name}
                </h3>
                <p className="text-sm text-[#9494a8] mb-4">{skill.description}</p>
                
                {!skill.unlocked && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#9494a8]">{skill.required_stat}</span>
                      <span className="text-[#f0f0f5]">{currentStat} / {skill.required_level}</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-[#1c1c28]" />
                  </div>
                )}
                
                <Button 
                  className={`w-full ${skill.unlocked ? 'bg-[#ff4500] hover:bg-[#ff5722] text-black' : 'bg-[#2a2a3a] text-[#5a5a6e] cursor-not-allowed'}`}
                  disabled={!skill.unlocked}
                  onClick={() => skill.unlocked && window.open(skill.course_link, '_blank')}
                >
                  {skill.unlocked ? 'Access Course' : 'Locked'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// LEADERBOARD VIEW
// ==========================================
const LeaderboardView = ({ leaderboard, user }) => {
  const userRank = leaderboard.findIndex(u => u.id === user.id) + 1;

  return (
    <div data-testid="leaderboard-view" className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#f0f0f5] font-['Space_Grotesk']">Global Leaderboard</h1>
        <p className="text-[#9494a8]">See how you rank against other heroes</p>
      </div>

      {/* Your Rank Card */}
      <Card className="bg-gradient-to-r from-[#ff4500]/20 to-[#ff6b35]/20 border-[#ff4500]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="rank-badge rank-1 w-12 h-12 text-lg">
                #{userRank || '?'}
              </div>
              <div>
                <p className="text-[#f0f0f5] font-semibold">Your Rank</p>
                <p className="text-[#9494a8]">Level {user.level} • {user.xp} XP</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[#ffd700] text-2xl font-bold flex items-center gap-2">
                <Flame className="w-6 h-6" /> {user.streak} Day Streak
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard List */}
      <Card className="bg-[#16161f] border-[#2a2a3a]">
        <CardContent className="p-4">
          {leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 mx-auto text-[#5a5a6e] mb-4" />
              <p className="text-[#9494a8]">No heroes on the leaderboard yet. Be the first!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((hero, index) => {
                const rank = index + 1;
                const isCurrentUser = hero.id === user.id;
                
                return (
                  <div 
                    key={hero.id}
                    className={`leaderboard-row ${rank <= 3 ? 'top-3' : ''} ${isCurrentUser ? 'bg-[#ff4500]/10 border border-[#ff4500]' : ''}`}
                  >
                    <div className={`rank-badge ${rank <= 3 ? `rank-${rank}` : 'bg-[#2a2a3a] text-[#9494a8]'} mr-4`}>
                      {rank}
                    </div>
                    <Avatar className="w-10 h-10 mr-3">
                      <AvatarImage src={hero.picture} />
                      <AvatarFallback className="bg-[#ff4500] text-black">{hero.name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className={`font-medium ${isCurrentUser ? 'text-[#ff4500]' : 'text-[#f0f0f5]'}`}>
                        {hero.name} {isCurrentUser && '(You)'}
                      </p>
                      <p className="text-xs text-[#9494a8]">Level {hero.level}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-[#ffd700]">{hero.xp} XP</p>
                      <p className="text-xs text-[#9494a8] flex items-center justify-end gap-1">
                        <Flame className="w-3 h-3 text-[#ff6b6b]" /> {hero.streak || 0}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ==========================================
// MAIN APP
// ==========================================
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Check for session on mount
  useEffect(() => {
    const checkAuth = async () => {
      // Check for session_id in URL (OAuth callback)
      const hash = window.location.hash;
      if (hash.includes('session_id=')) {
        const sessionId = new URLSearchParams(hash.substring(1)).get('session_id');
        if (sessionId) {
          try {
            const res = await api.get(`/auth/session?session_id=${sessionId}`);
            setUser(res.data.user);
            window.history.replaceState(null, '', window.location.pathname);
            
            // Check if onboarding needed
            if (!res.data.user.onboarding_complete) {
              setShowOnboarding(true);
            }
          } catch (err) {
            console.error("Session error:", err);
          }
        }
      } else {
        // Check existing session
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
          if (!res.data.onboarding_complete) {
            setShowOnboarding(true);
          }
        } catch (err) {
          // Not authenticated
        }
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const handleOnboardingComplete = async (data) => {
    try {
      const res = await api.post('/users/onboarding', data);
      setUser(res.data);
      setShowOnboarding(false);
      toast.success("Welcome aboard, hero! Your journey begins now.");
    } catch (err) {
      toast.error("Failed to complete onboarding");
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
      window.location.href = '/';
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-[#ff4500] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-[#9494a8]">Loading Self Accountability System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#16161f',
            color: '#f0f0f5',
            border: '1px solid #2a2a3a',
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route 
            path="/" 
            element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} 
          />
          <Route 
            path="/dashboard" 
            element={
              !user ? (
                <Navigate to="/" replace />
              ) : showOnboarding ? (
                <OnboardingChat onComplete={handleOnboardingComplete} userName={user.name} />
              ) : (
                <Dashboard user={user} setUser={setUser} onLogout={handleLogout} />
              )
            } 
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
