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
  Circle, Trash2, Menu, LogOut, Lightbulb, RefreshCw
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
// ONBOARDING CHAT COMPONENT - IMPROVED & MASCULINE
// ==========================================
const OnboardingChat = ({ onComplete, userName }) => {
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [userData, setUserData] = useState({ name: userName || "", goals: "", problems: "" });

  const chatFlow = [
    { text: "Listen up. I'm Coach Shae, and I don't do excuses. I'm here to hold you accountable.", delay: 1200 },
    { text: "This isn't some feel-good app. This is about RESULTS. Real transformation. Real accountability.", delay: 1500 },
    { text: "First things first - what's your name?", input: "name", delay: 1000 },
    { text: `Alright {name}, let's get down to business. What are you here to accomplish? What do you ACTUALLY want?`, input: "goals", delay: 1300 },
    { text: "Good. Now tell me what's been stopping you. What's the real problem? No BS.", input: "problems", delay: 1300 },
    { text: "I see what we're working with. Here's what's about to happen:", delay: 1200 },
    { text: "You're going to show up. Every. Single. Day. No excuses. Time to prove yourself.", delay: 1500, final: true }
  ];

  const processMessage = useCallback((index) => {
    if (index >= chatFlow.length) return;
    
    setIsTyping(true);
    const step = chatFlow[index];
    const delay = step.delay || 1300;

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
  }, [chatFlow, userData, onComplete]);

  useEffect(() => {
    processMessage(0);
  }, []);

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
        <Card className="bg-[#1f2937] border-[#374151] overflow-hidden shadow-2xl">
          <CardHeader className="border-b border-[#374151] pb-4 bg-gradient-to-r from-[#7f1d1d] to-[#1f2937]">
            <div className="flex items-center gap-4">
              <Avatar className="w-14 h-14 ring-2 ring-[#dc2626]">
                <AvatarImage src={COACH_AVATAR} alt="Coach Shae" />
                <AvatarFallback className="bg-[#dc2626] text-white font-bold">CS</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-[#f9fafb] font-['Space_Grotesk'] font-bold">COACH SHAE</CardTitle>
                <CardDescription className="text-[#f59e0b] font-semibold">Your Accountability Partner</CardDescription>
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
                    <div className="typing-indicator bg-[#374151] rounded-2xl">
                      <span></span><span></span><span></span>
                    </div>
                  </motion.div>
                )}
              </div>
            </ScrollArea>
            
            {currentStepData?.input && !isTyping && (
              <form onSubmit={handleSubmit} className="p-4 border-t border-[#374151] bg-[#111827]">
                <div className="flex gap-2">
                  <Input
                    data-testid={`onboarding-input-${currentStepData.input}`}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentStepData.input === 'name' ? 'Your name...' : 'Type your answer...'}
                    className="bg-[#374151] border-[#4b5563] text-[#f9fafb] focus:border-[#dc2626] font-semibold"
                    autoFocus
                  />
                  <Button 
                    data-testid="onboarding-submit-btn"
                    type="submit" 
                    className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:from-[#b91c1c] hover:to-[#7f1d1d] text-white font-bold"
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(220,38,38,0.15)_0%,_transparent_50%)]" />
      <div className="absolute top-20 left-20 w-72 h-72 bg-[#dc2626] opacity-10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#f59e0b] opacity-10 rounded-full blur-3xl" />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="flex justify-between items-center p-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#dc2626] to-[#f59e0b] flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold font-['Space_Grotesk'] text-[#f9fafb]">Self Accountability System</span>
          </div>
          <Button 
            data-testid="login-btn"
            onClick={handleLogin}
            className="bg-transparent border-2 border-[#374151] hover:border-[#dc2626] hover:bg-[#dc2626]/10 text-[#f9fafb] font-bold"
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
              <Badge className="bg-[#dc2626]/20 text-[#dc2626] border-[#dc2626]/30 mb-6 font-bold uppercase">
                <Flame className="w-3 h-3 mr-1" /> No Excuses. Only Results.
              </Badge>
              <h1 className="text-5xl lg:text-6xl font-bold font-['Space_Grotesk'] text-[#f9fafb] leading-tight mb-6">
                Hold Yourself
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#dc2626] to-[#f59e0b]"> Accountable</span>
              </h1>
              <p className="text-lg text-[#9ca3af] mb-8 max-w-lg font-medium">
                No more empty promises. No more excuses. Track your progress, crush your goals, 
                and become the man you're meant to be. Real accountability. Real results.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  data-testid="start-journey-btn"
                  onClick={handleLogin}
                  className="bg-gradient-to-r from-[#dc2626] to-[#f59e0b] text-white font-bold text-lg px-8 py-6 hover:opacity-90 uppercase"
                >
                  Start Now <ChevronRight className="ml-2" />
                </Button>
              </div>
              
              {/* Stats */}
              <div className="flex gap-8 mt-12">
                <div>
                  <div className="text-3xl font-bold text-[#dc2626] font-['Space_Grotesk']">10K+</div>
                  <div className="text-sm text-[#9ca3af] font-semibold">Men Taking Action</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#f59e0b] font-['Space_Grotesk']">500K+</div>
                  <div className="text-sm text-[#9ca3af] font-semibold">Goals Crushed</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#10b981] font-['Space_Grotesk']">95%</div>
                  <div className="text-sm text-[#9ca3af] font-semibold">Success Rate</div>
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
              <Card className="bg-[#1f2937] border-[#374151] p-6 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#dc2626]/30 to-transparent rounded-bl-full" />
                
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="w-16 h-16 ring-2 ring-[#f59e0b]">
                    <AvatarImage src={COACH_AVATAR_ALT} />
                    <AvatarFallback>SH</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold text-[#f9fafb] font-['Space_Grotesk']">Coach Shae</h3>
                    <p className="text-sm text-[#9ca3af] font-semibold">Your Accountability Coach</p>
                  </div>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[#9ca3af] font-semibold">Level 12</span>
                    <span className="text-[#dc2626] font-bold">2,450 XP</span>
                  </div>
                  <Progress value={65} className="h-2 bg-[#374151]" />
                </div>
                
                <div className="grid grid-cols-5 gap-3">
                  {[
                    { icon: Dumbbell, label: "STR", value: 45, color: "#ef4444" },
                    { icon: Brain, label: "INT", value: 38, color: "#3b82f6" },
                    { icon: Star, label: "CHA", value: 32, color: "#f59e0b" },
                    { icon: Shield, label: "WIL", value: 28, color: "#a855f7" },
                    { icon: Heart, label: "VIT", value: 41, color: "#10b981" },
                  ].map((stat, i) => (
                    <div key={i} className="text-center">
                      <div className="w-10 h-10 mx-auto mb-1 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                        <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                      </div>
                      <div className="text-xs text-[#9ca3af] font-semibold">{stat.label}</div>
                      <div className="text-sm font-bold" style={{ color: stat.color }}>{stat.value}</div>
                    </div>
                  ))}
                </div>
              </Card>
              
              {/* Floating elements */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-gradient-to-r from-[#dc2626] to-[#b91c1c] text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 shadow-lg"
              >
                <Flame className="w-4 h-4" /> 7 Day Streak
              </motion.div>
            </motion.div>
          </div>
          
          {/* Features */}
          <div className="mt-32">
            <h2 className="text-3xl font-bold text-center text-[#f9fafb] font-['Space_Grotesk'] mb-12 uppercase">Your Arsenal</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: Target, title: "Daily Missions", desc: "Complete daily objectives and track your progress", color: "#dc2626" },
                { icon: MessageCircle, title: "AI Accountability Coach", desc: "Get real feedback from Coach Shae - no sugar coating", color: "#f59e0b" },
                { icon: Trophy, title: "Compete & Dominate", desc: "See how you stack up against others", color: "#d97706" },
                { icon: Scroll, title: "Track Everything", desc: "Log your wins, losses, and everything between", color: "#a855f7" },
                { icon: Award, title: "Unlock Achievements", desc: "Earn badges and skills as you level up", color: "#ef4444" },
                { icon: Lightbulb, title: "Daily Motivation", desc: "Get fired up with powerful quotes from Shae", color: "#f59e0b" },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="bg-[#1f2937] border-[#374151] p-6 h-full hover:border-[#dc2626]/50 cursor-pointer group transition-all">
                    <div className="w-12 h-12 rounded-lg mb-4 flex items-center justify-center" style={{ backgroundColor: `${feature.color}20` }}>
                      <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                    </div>
                    <h3 className="text-lg font-bold text-[#f9fafb] mb-2 group-hover:text-[#dc2626] uppercase">{feature.title}</h3>
                    <p className="text-[#9ca3af] text-sm font-medium">{feature.desc}</p>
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
    { id: "quests", icon: Sword, label: "Missions" },
    { id: "mentor", icon: MessageCircle, label: "Coach" },
    { id: "motivation", icon: Lightbulb, label: "Motivation" },
    { id: "journal", icon: Scroll, label: "Journal" },
    { id: "skills", icon: Award, label: "Skills" },
    { id: "leaderboard", icon: Trophy, label: "Leaderboard" },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-[#111827] border-r border-[#374151] h-screen flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#dc2626] to-[#f59e0b] flex items-center justify-center">
            <Target className="w-6 h-6 text-white" />
          </div>
          <span className="text-lg font-bold font-['Space_Grotesk'] text-[#f9fafb]">SAS</span>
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
      
      <div className="p-4 border-t border-[#374151]">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user.picture} />
            <AvatarFallback className="bg-[#dc2626] text-white font-bold">{user.name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#f9fafb] truncate">{user.name}</p>
            <p className="text-xs text-[#9ca3af] font-medium">Level {user.level}</p>
          </div>
        </div>
        <Button 
          data-testid="logout-btn"
          variant="ghost" 
          className="w-full justify-start text-[#9ca3af] hover:text-[#f9fafb] hover:bg-[#374151] font-semibold"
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
          <div className="w-16 h-16 rounded-full border-4 border-[#dc2626] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-[#9ca3af] font-semibold">Loading your mission...</p>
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
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#111827] border-b border-[#374151] p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#dc2626] to-[#f59e0b] flex items-center justify-center">
            <Target className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold font-['Space_Grotesk'] text-[#f9fafb]">SAS</span>
        </div>
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6 text-[#f9fafb]" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 bg-[#111827] border-r border-[#374151]">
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
            <MotivationView />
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
      toast.success(res.data.message, { icon: <Zap className="text-[#f59e0b]" /> });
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
      link.download = `accountability-streak-${user.streak}.png`;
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
          className={`${cellClass} ${isToday ? 'ring-2 ring-[#dc2626]' : ''}`}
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
          <h1 className="text-3xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Welcome back, {user.name}</h1>
          <p className="text-[#9ca3af] font-semibold">Time to get to work. No excuses.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button data-testid="share-snapshot-btn" className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold">
              <Share2 className="w-4 h-4 mr-2" /> Share Progress
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1f2937] border-[#374151] max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#f9fafb] font-bold uppercase">Share Your Wins</DialogTitle>
              <DialogDescription className="text-[#9ca3af]">Download your streak snapshot</DialogDescription>
            </DialogHeader>
            <div ref={snapshotRef} className="snapshot-container text-center">
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 mb-2">
                  <Target className="w-6 h-6 text-[#dc2626]" />
                  <span className="text-xl font-bold text-[#f9fafb] font-['Space_Grotesk']">Self Accountability System</span>
                </div>
              </div>
              <Avatar className="w-20 h-20 mx-auto mb-4 ring-2 ring-[#f59e0b]">
                <AvatarImage src={user.picture} />
                <AvatarFallback className="bg-[#dc2626] text-white text-2xl font-bold">{user.name?.[0]}</AvatarFallback>
              </Avatar>
              <h3 className="text-xl font-bold text-[#f9fafb] mb-1">{user.name}</h3>
              <p className="text-[#9ca3af] mb-4 font-semibold">Level {user.level}</p>
              <div className="flex justify-center gap-6 mb-4">
                <div className="text-center">
                  <Flame className="w-8 h-8 mx-auto text-[#ef4444] mb-1" />
                  <div className="text-2xl font-bold text-[#f59e0b]">{user.streak}</div>
                  <div className="text-xs text-[#9ca3af] font-semibold">Day Streak</div>
                </div>
                <div className="text-center">
                  <Zap className="w-8 h-8 mx-auto text-[#dc2626] mb-1" />
                  <div className="text-2xl font-bold text-[#dc2626]">{user.xp}</div>
                  <div className="text-xs text-[#9ca3af] font-semibold">Total XP</div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={generateSnapshot} className="w-full bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold">
                <Download className="w-4 h-4 mr-2" /> Download
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#1f2937] border-[#374151]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#f59e0b]/20 flex items-center justify-center">
                <Crown className="w-6 h-6 text-[#f59e0b]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f9fafb]">{user.level}</p>
                <p className="text-sm text-[#9ca3af] font-semibold">Level</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1f2937] border-[#374151]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#dc2626]/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-[#dc2626]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f9fafb]">{user.xp}</p>
                <p className="text-sm text-[#9ca3af] font-semibold">Total XP</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1f2937] border-[#374151]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#ef4444]/20 flex items-center justify-center">
                <Flame className="w-6 h-6 text-[#ef4444]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f9fafb]">{user.streak}</p>
                <p className="text-sm text-[#9ca3af] font-semibold">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1f2937] border-[#374151]">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#10b981]/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#10b981]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#f9fafb]">{completedToday}/{todaysTasks.length}</p>
                <p className="text-sm text-[#9ca3af] font-semibold">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* XP Progress */}
      <Card className="bg-[#1f2937] border-[#374151]">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#9ca3af] font-semibold">Progress to Level {user.level + 1}</span>
            <span className="text-[#dc2626] font-bold">{Math.floor(currentLevelXp)} / {xpForNextLevel} XP</span>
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
        <Card className="bg-[#1f2937] border-[#374151]">
          <CardHeader>
            <CardTitle className="text-[#f9fafb] font-['Space_Grotesk'] font-bold uppercase">Your Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "strength", label: "Strength", icon: Dumbbell, color: "#ef4444" },
              { key: "intellect", label: "Intellect", icon: Brain, color: "#3b82f6" },
              { key: "charisma", label: "Charisma", icon: Star, color: "#f59e0b" },
              { key: "willpower", label: "Willpower", icon: Shield, color: "#a855f7" },
              { key: "vitality", label: "Vitality", icon: Heart, color: "#10b981" },
            ].map((stat) => (
              <div key={stat.key} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-[#f9fafb] font-semibold">{stat.label}</span>
                    <span className="text-sm font-bold" style={{ color: stat.color }}>{user.stats?.[stat.key] || 0}</span>
                  </div>
                  <Progress 
                    value={Math.min((user.stats?.[stat.key] || 0), 100)} 
                    className="h-2 bg-[#374151]"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Today's Missions */}
        <Card className="bg-[#1f2937] border-[#374151]">
          <CardHeader>
            <CardTitle className="text-[#f9fafb] font-['Space_Grotesk'] font-bold uppercase">Today's Missions</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              {todaysTasks.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 mx-auto text-[#6b7280] mb-3" />
                  <p className="text-[#9ca3af] font-semibold">No missions yet. Create one!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todaysTasks.map((task) => {
                    const isCompleted = task.completed_dates?.includes(today);
                    return (
                      <div 
                        key={task.id}
                        data-testid={`task-${task.id}`}
                        className={`flex items-center gap-3 p-3 rounded-lg border ${isCompleted ? 'bg-[#dc2626]/10 border-[#dc2626]/30' : 'bg-[#374151] border-[#4b5563]'}`}
                      >
                        <Checkbox
                          data-testid={`task-checkbox-${task.id}`}
                          checked={isCompleted}
                          onCheckedChange={() => !isCompleted && completeTask(task.id)}
                          disabled={isCompleted}
                          className="border-[#4b5563] data-[state=checked]:bg-[#dc2626] data-[state=checked]:border-[#dc2626]"
                        />
                        <div className="flex-1">
                          <p className={`font-semibold ${isCompleted ? 'text-[#dc2626]' : 'text-[#f9fafb]'}`}>{task.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className={`cat-${task.category} text-xs font-bold`}>{task.category}</Badge>
                            <span className="text-xs text-[#9ca3af] font-semibold">+{task.points} {task.stat_type}</span>
                          </div>
                        </div>
                        {isCompleted && <CheckCircle2 className="w-5 h-5 text-[#dc2626]" />}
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
      <Card className="bg-[#1f2937] border-[#374151]">
        <CardHeader>
          <CardTitle className="text-[#f9fafb] font-['Space_Grotesk'] font-bold uppercase">Activity Tracker - {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs text-[#9ca3af] font-semibold">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {renderGrid()}
          </div>
          <div className="flex items-center justify-end gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#374151] border border-[#4b5563]" />
              <span className="text-xs text-[#9ca3af] font-semibold">None</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#dc2626]/30 border border-[#dc2626]" />
              <span className="text-xs text-[#9ca3af] font-semibold">Partial</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#dc2626]" />
              <span className="text-xs text-[#9ca3af] font-semibold">Complete</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ==========================================
// QUESTS/MISSIONS VIEW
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
      toast.error("Mission title required");
      return;
    }
    try {
      const res = await api.post("/tasks", newTask);
      setTasks(prev => [...prev, res.data]);
      setIsCreating(false);
      setNewTask({ title: "", description: "", category: "health", stat_type: "strength", points: 10, is_daily: true });
      toast.success("Mission created!");
    } catch (err) {
      toast.error("Failed to create mission");
    }
  };

  const completeTask = async (taskId) => {
    try {
      const res = await api.post(`/tasks/${taskId}/complete`);
      toast.success(res.data.message, { icon: <Zap className="text-[#f59e0b]" /> });
      setTasks(prev => prev.map(t => t.id === taskId ? res.data.task : t));
      refreshUser();
      // Refresh grid data
      const gridRes = await api.get("/grid-data");
      setGridData(gridRes.data.data || {});
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to complete mission");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      toast.success("Mission deleted");
    } catch (err) {
      toast.error("Failed to delete mission");
    }
  };

  return (
    <div data-testid="quests-view" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Mission Board</h1>
          <p className="text-[#9ca3af] font-semibold">Complete missions to earn XP and level up</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button data-testid="create-quest-btn" className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold">
              <Plus className="w-4 h-4 mr-2" /> New Mission
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1f2937] border-[#374151]">
            <DialogHeader>
              <DialogTitle className="text-[#f9fafb] font-bold uppercase">Create Mission</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#9ca3af] mb-1 block font-semibold">Mission Title</label>
                <Input
                  data-testid="quest-title-input"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g., Morning Workout"
                  className="bg-[#374151] border-[#4b5563] text-[#f9fafb] font-semibold"
                />
              </div>
              <div>
                <label className="text-sm text-[#9ca3af] mb-1 block font-semibold">Description (optional)</label>
                <Textarea
                  data-testid="quest-description-input"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Details..."
                  className="bg-[#374151] border-[#4b5563] text-[#f9fafb]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[#9ca3af] mb-1 block font-semibold">Category</label>
                  <Select 
                    value={newTask.category} 
                    onValueChange={(v) => setNewTask({ ...newTask, category: v, stat_type: categoryStats[v][0] })}
                  >
                    <SelectTrigger data-testid="quest-category-select" className="bg-[#374151] border-[#4b5563] text-[#f9fafb]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#374151] border-[#4b5563]">
                      <SelectItem value="health">Health</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="mindset">Mindset</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-[#9ca3af] mb-1 block font-semibold">Stat Boost</label>
                  <Select 
                    value={newTask.stat_type} 
                    onValueChange={(v) => setNewTask({ ...newTask, stat_type: v })}
                  >
                    <SelectTrigger data-testid="quest-stat-select" className="bg-[#374151] border-[#4b5563] text-[#f9fafb]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#374151] border-[#4b5563]">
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
                <label className="text-sm text-[#9ca3af] mb-1 block font-semibold">Points: {newTask.points}</label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={newTask.points}
                  onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) })}
                  className="w-full accent-[#dc2626]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-[#4b5563] text-[#9ca3af]">
                Cancel
              </Button>
              <Button data-testid="save-quest-btn" onClick={createTask} className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold">
                Create Mission
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-[#1f2937] border border-[#374151]">
          <TabsTrigger value="all" className="data-[state=active]:bg-[#dc2626] data-[state=active]:text-white font-semibold">All</TabsTrigger>
          <TabsTrigger value="health" className="data-[state=active]:bg-[#10b981] data-[state=active]:text-white font-semibold">Health</TabsTrigger>
          <TabsTrigger value="business" className="data-[state=active]:bg-[#3b82f6] data-[state=active]:text-white font-semibold">Business</TabsTrigger>
          <TabsTrigger value="mindset" className="data-[state=active]:bg-[#a855f7] data-[state=active]:text-white font-semibold">Mindset</TabsTrigger>
        </TabsList>
        
        {["all", "health", "business", "mindset"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {tasks
                .filter(t => tab === "all" || t.category === tab)
                .map((task) => {
                  const isCompleted = task.completed_dates?.includes(today);
                  const statColors = {
                    strength: "#ef4444",
                    intellect: "#3b82f6",
                    charisma: "#f59e0b",
                    willpower: "#a855f7",
                    vitality: "#10b981"
                  };
                  
                  return (
                    <Card 
                      key={task.id}
                      data-testid={`quest-card-${task.id}`}
                      className={`bg-[#1f2937] border-[#374151] ${isCompleted ? 'border-[#dc2626] glow-red' : ''}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <Badge variant="outline" className={`cat-${task.category} font-bold`}>{task.category}</Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-[#6b7280] hover:text-[#ef4444]"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <h3 className={`text-lg font-bold mb-2 ${isCompleted ? 'text-[#dc2626]' : 'text-[#f9fafb]'}`}>
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-sm text-[#9ca3af] mb-3 font-medium">{task.description}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold" style={{ color: statColors[task.stat_type] }}>
                              +{task.points} {task.stat_type}
                            </span>
                          </div>
                          {isCompleted ? (
                            <Badge className="bg-[#dc2626]/20 text-[#dc2626] border-[#dc2626] font-bold">
                              <CheckCircle2 className="w-3 h-3 mr-1" /> DONE
                            </Badge>
                          ) : (
                            <Button
                              data-testid={`complete-quest-${task.id}`}
                              size="sm"
                              className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold"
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
                <Target className="w-16 h-16 mx-auto text-[#6b7280] mb-4" />
                <p className="text-[#9ca3af] font-semibold">No missions in this category yet. Create one!</p>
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
        <Avatar className="w-14 h-14 ring-2 ring-[#dc2626]">
          <AvatarImage src={COACH_AVATAR} alt="Coach Shae" />
          <AvatarFallback className="bg-[#dc2626] text-white font-bold">CS</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Coach Shae</h1>
          <p className="text-[#9ca3af] font-semibold">Your Accountability Coach</p>
        </div>
      </div>
      
      <Card className="flex-1 bg-[#1f2937] border-[#374151] flex flex-col overflow-hidden">
        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Avatar className="w-24 h-24 ring-4 ring-[#dc2626] mb-6">
                <AvatarImage src={COACH_AVATAR} />
              </Avatar>
              <h2 className="text-xl font-bold text-[#f9fafb] mb-2 uppercase">Ready to work, {user.name}?</h2>
              <p className="text-[#9ca3af] max-w-md font-medium">
                I'm Coach Shae. I don't do excuses. Ask me about your goals, 
                get brutally honest feedback, or request an accountability check-in.
              </p>
              <div className="flex flex-wrap gap-2 mt-6 justify-center">
                {["How do I stay consistent?", "Check my progress", "I need a push"].map((prompt, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="border-[#374151] text-[#9ca3af] hover:border-[#dc2626] hover:text-[#dc2626] font-semibold"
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
                  <div className="typing-indicator bg-[#374151] rounded-2xl">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
        
        <div className="p-4 border-t border-[#374151]">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
            <Input
              data-testid="mentor-chat-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask Coach Shae..."
              className="bg-[#374151] border-[#4b5563] text-[#f9fafb] focus:border-[#dc2626] font-semibold"
              disabled={isLoading}
            />
            <Button 
              data-testid="mentor-send-btn"
              type="submit" 
              className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white"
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
// MOTIVATION VIEW - NEW FEATURE
// ==========================================
const MotivationView = () => {
  const [quotes, setQuotes] = useState([]);
  const [currentQuote, setCurrentQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    try {
      const res = await api.get("/quotes");
      setQuotes(res.data);
      if (res.data.length > 0) {
        setCurrentQuote(res.data[Math.floor(Math.random() * res.data.length)]);
      }
    } catch (err) {
      console.error("Failed to load quotes:", err);
    } finally {
      setLoading(false);
    }
  };

  const getRandomQuote = () => {
    if (quotes.length > 0) {
      const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      setCurrentQuote(randomQuote);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 rounded-full border-4 border-[#dc2626] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="motivation-view" className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Daily Motivation</h1>
        <p className="text-[#9ca3af] font-semibold">Quotes from Shae's Personal Library</p>
      </div>

      {/* Featured Quote */}
      {currentQuote && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          key={currentQuote.id}
        >
          <Card className="bg-gradient-to-br from-[#7f1d1d] to-[#1f2937] border-[#dc2626] p-8 text-center relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#f59e0b] opacity-10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <Lightbulb className="w-16 h-16 mx-auto mb-6 text-[#f59e0b]" />
              <blockquote className="text-2xl md:text-3xl font-bold text-[#f9fafb] mb-6 font-['Space_Grotesk'] leading-relaxed">
                "{currentQuote.quote}"
              </blockquote>
              <p className="text-[#f59e0b] font-bold text-lg uppercase">— {currentQuote.author}</p>
              <Button 
                onClick={getRandomQuote}
                className="mt-6 bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Get Another
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Quote Categories */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {["action", "discipline", "accountability", "perseverance", "growth", "resilience"].map((category) => {
          const categoryQuotes = quotes.filter(q => q.category === category);
          return (
            <Card key={category} className="bg-[#1f2937] border-[#374151] p-4">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-[#f9fafb] font-['Space_Grotesk'] font-bold uppercase text-lg">{category}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-[#9ca3af] font-semibold mb-2">{categoryQuotes.length} quotes</p>
                {categoryQuotes.length > 0 && (
                  <p className="text-sm text-[#9ca3af] italic">"{categoryQuotes[0].quote}"</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* All Quotes */}
      <Card className="bg-[#1f2937] border-[#374151]">
        <CardHeader>
          <CardTitle className="text-[#f9fafb] font-['Space_Grotesk'] font-bold uppercase">All Quotes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {quotes.map((quote, i) => (
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 bg-[#374151] rounded-lg border-l-4 border-[#dc2626]"
              >
                <p className="text-[#f9fafb] font-semibold mb-2">"{quote.quote}"</p>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#f59e0b] font-bold">— {quote.author}</p>
                  <Badge className="bg-[#dc2626]/20 text-[#dc2626] border-[#dc2626] font-bold uppercase text-xs">
                    {quote.category}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ==========================================
// JOURNAL VIEW
// ==========================================
const JournalView = ({ journal, setJournal }) => {
  const [activeType, setActiveType] = useState("all");
  const [isCreating, setIsCreating] = useState(false);
  const [newEntry, setNewEntry] = useState({ entry_type: "gratitude", content: "" });

  const entryTypes = [
    { id: "gratitude", label: "Gratitude", icon: Star, color: "#f59e0b" },
    { id: "mission", label: "Daily Mission", icon: Target, color: "#dc2626" },
    { id: "accomplishment", label: "Win", icon: Trophy, color: "#10b981" },
    { id: "diary", label: "Notes", icon: Scroll, color: "#a855f7" },
  ];

  const createEntry = async () => {
    if (!newEntry.content.trim()) {
      toast.error("Entry content required");
      return;
    }
    try {
      const res = await api.post("/journal", newEntry);
      setJournal(prev => [res.data, ...prev]);
      setIsCreating(false);
      setNewEntry({ entry_type: "gratitude", content: "" });
      toast.success("+5 XP for journaling!", { icon: <Sparkles className="text-[#f59e0b]" /> });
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
          <h1 className="text-3xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Journal</h1>
          <p className="text-[#9ca3af] font-semibold">Track your journey</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button data-testid="create-journal-btn" className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold">
              <Plus className="w-4 h-4 mr-2" /> New Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1f2937] border-[#374151]">
            <DialogHeader>
              <DialogTitle className="text-[#f9fafb] font-bold uppercase">Create Entry</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#9ca3af] mb-2 block font-semibold">Entry Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {entryTypes.map((type) => (
                    <Button
                      key={type.id}
                      type="button"
                      variant="outline"
                      className={`justify-start ${newEntry.entry_type === type.id ? 'border-[#dc2626] bg-[#dc2626]/10' : 'border-[#4b5563]'}`}
                      onClick={() => setNewEntry({ ...newEntry, entry_type: type.id })}
                    >
                      <type.icon className="w-4 h-4 mr-2" style={{ color: type.color }} />
                      <span className="text-[#f9fafb] font-semibold">{type.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-[#9ca3af] mb-1 block font-semibold">Content</label>
                <Textarea
                  data-testid="journal-content-input"
                  value={newEntry.content}
                  onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                  placeholder={newEntry.entry_type === 'gratitude' ? "What are you grateful for?" : 
                    newEntry.entry_type === 'mission' ? "What's your mission?" :
                    newEntry.entry_type === 'accomplishment' ? "What did you accomplish?" : "Write your thoughts..."}
                  className="bg-[#374151] border-[#4b5563] text-[#f9fafb] min-h-[150px]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-[#4b5563] text-[#9ca3af]">
                Cancel
              </Button>
              <Button data-testid="save-journal-btn" onClick={createEntry} className="bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white font-bold">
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
              className={`bg-[#1f2937] border-[#374151] cursor-pointer hover:border-[#dc2626]/50 ${activeType === type.id ? 'border-[#dc2626]' : ''}`}
              onClick={() => setActiveType(activeType === type.id ? "all" : type.id)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${type.color}20` }}>
                  <type.icon className="w-5 h-5" style={{ color: type.color }} />
                </div>
                <div>
                  <p className="text-sm text-[#9ca3af] font-semibold">{type.label}</p>
                  <p className="text-xl font-bold text-[#f9fafb]">{count}</p>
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
            <Scroll className="w-16 h-16 mx-auto text-[#6b7280] mb-4" />
            <p className="text-[#9ca3af] font-semibold">No entries yet. Start journaling!</p>
          </div>
        ) : (
          filteredJournal.map((entry) => {
            const type = entryTypes.find(t => t.id === entry.entry_type);
            return (
              <Card key={entry.id} className="bg-[#1f2937] border-[#374151]">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`journal-type journal-${entry.entry_type}`}>
                        {type?.label}
                      </span>
                      <span className="text-sm text-[#6b7280] font-semibold">{entry.date}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#6b7280] hover:text-[#ef4444]"
                      onClick={() => deleteEntry(entry.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-[#f9fafb] whitespace-pre-wrap font-medium">{entry.content}</p>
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
    health: "#10b981",
    business: "#3b82f6",
    mindset: "#a855f7",
  };

  return (
    <div data-testid="skills-view" className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Skill Arsenal</h1>
        <p className="text-[#9ca3af] font-semibold">Unlock skills by leveling up your stats</p>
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
                    <Icon className="w-7 h-7" style={{ color: skill.unlocked ? color : '#6b7280' }} />
                  </div>
                  {skill.unlocked ? (
                    <Badge className="bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b] font-bold">
                      <Sparkles className="w-3 h-3 mr-1" /> UNLOCKED
                    </Badge>
                  ) : (
                    <Lock className="w-5 h-5 text-[#6b7280]" />
                  )}
                </div>
                
                <h3 className={`text-lg font-bold mb-1 uppercase ${skill.unlocked ? 'text-[#f9fafb]' : 'text-[#9ca3af]'}`}>
                  {skill.name}
                </h3>
                <p className="text-sm text-[#9ca3af] mb-4 font-medium">{skill.description}</p>
                
                {!skill.unlocked && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#9ca3af] font-semibold">{skill.required_stat}</span>
                      <span className="text-[#f9fafb] font-semibold">{currentStat} / {skill.required_level}</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-[#374151]" />
                  </div>
                )}
                
                <Button 
                  className={`w-full font-bold uppercase ${skill.unlocked ? 'bg-gradient-to-r from-[#dc2626] to-[#b91c1c] hover:opacity-90 text-white' : 'bg-[#4b5563] text-[#6b7280] cursor-not-allowed'}`}
                  disabled={!skill.unlocked}
                  onClick={() => skill.unlocked && window.open(skill.course_link, '_blank')}
                >
                  {skill.unlocked ? 'Access Course' : 'LOCKED'}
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
        <h1 className="text-3xl font-bold text-[#f9fafb] font-['Space_Grotesk'] uppercase">Global Leaderboard</h1>
        <p className="text-[#9ca3af] font-semibold">See how you stack up</p>
      </div>

      {/* Your Rank Card */}
      <Card className="bg-gradient-to-r from-[#7f1d1d]/30 to-[#1f2937] border-[#dc2626]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="rank-badge rank-1 w-12 h-12 text-lg">
                #{userRank || '?'}
              </div>
              <div>
                <p className="text-[#f9fafb] font-bold uppercase">Your Rank</p>
                <p className="text-[#9ca3af] font-semibold">Level {user.level} • {user.xp} XP</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[#f59e0b] text-2xl font-bold flex items-center gap-2">
                <Flame className="w-6 h-6" /> {user.streak} Day Streak
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard List */}
      <Card className="bg-[#1f2937] border-[#374151]">
        <CardContent className="p-4">
          {leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 mx-auto text-[#6b7280] mb-4" />
              <p className="text-[#9ca3af] font-semibold">No one on the leaderboard yet!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((hero, index) => {
                const rank = index + 1;
                const isCurrentUser = hero.id === user.id;
                
                return (
                  <div 
                    key={hero.id}
                    className={`leaderboard-row ${rank <= 3 ? 'top-3' : ''} ${isCurrentUser ? 'bg-[#dc2626]/10 border border-[#dc2626]' : ''}`}
                  >
                    <div className={`rank-badge ${rank <= 3 ? `rank-${rank}` : 'bg-[#4b5563] text-[#9ca3af]'} mr-4`}>
                      {rank}
                    </div>
                    <Avatar className="w-10 h-10 mr-3">
                      <AvatarImage src={hero.picture} />
                      <AvatarFallback className="bg-[#dc2626] text-white font-bold">{hero.name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className={`font-bold ${isCurrentUser ? 'text-[#dc2626]' : 'text-[#f9fafb]'}`}>
                        {hero.name} {isCurrentUser && '(You)'}
                      </p>
                      <p className="text-xs text-[#9ca3af] font-semibold">Level {hero.level}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#f59e0b]">{hero.xp} XP</p>
                      <p className="text-xs text-[#9ca3af] flex items-center justify-end gap-1 font-semibold">
                        <Flame className="w-3 h-3 text-[#ef4444]" /> {hero.streak || 0}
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
          const res = await api.get("/auth/me");
          setUser(res.data);
          
          if (!res.data.onboarding_complete) {
            setShowOnboarding(true);
          }
        } catch (err) {
          console.error("Not authenticated");
        }
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const handleOnboardingComplete = async (userData) => {
    try {
      const res = await api.post("/users/onboarding", userData);
      setUser(res.data);
      setShowOnboarding(false);
    } catch (err) {
      console.error("Onboarding error:", err);
      toast.error("Failed to complete onboarding");
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      window.location.href = "/";
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-[#dc2626] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-[#9ca3af] font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#f9fafb',
            border: '1px solid #374151',
          },
        }}
      />
      <Routes>
        <Route path="/" element={!user ? <LandingPage /> : <Navigate to="/dashboard" />} />
        <Route 
          path="/dashboard" 
          element={
            user ? (
              showOnboarding ? (
                <OnboardingChat 
                  onComplete={handleOnboardingComplete}
                  userName={user.name}
                />
              ) : (
                <Dashboard user={user} setUser={setUser} onLogout={handleLogout} />
              )
            ) : (
              <Navigate to="/" />
            )
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
