"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { 
  Laptop, 
  Wifi, 
  Shield, 
  Server, 
  Check, 
  ArrowRight,
  Menu,
  X,
  Github,
  Terminal as TerminalIcon,
  Copy,
  ExternalLink,
  Play,
  Lock,
  FileText,
  Users,
  Cpu,
  Activity,
  Database,
  CheckCircle,
  HelpCircle,
  Sun,
  Moon
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import useChangeTitle from "@/hooks/changeTitle";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";

export default function HomePage() {
  useChangeTitle("Home");
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedText, setCopiedText] = useState("");
  const [terminalStep, setTerminalStep] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-typing simulator for the hero mock terminal
  useEffect(() => {
    const timer = setInterval(() => {
      setTerminalStep((prev) => (prev < 4 ? prev + 1 : 0));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(""), 2000);
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-background text-foreground overflow-x-hidden font-sans selection:bg-orange-500 selection:text-white transition-colors duration-300">
      {/* Background glowing blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-purple-500/10 to-indigo-500/10 dark:from-purple-900/30 dark:to-indigo-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-br from-orange-500/10 to-pink-500/10 dark:from-orange-600/10 dark:to-pink-900/20 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-[20%] w-[60vw] h-[40vw] rounded-full bg-gradient-to-tr from-blue-500/10 to-purple-500/10 dark:from-blue-900/20 dark:to-purple-950/30 blur-[130px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md transition-colors">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
              <Logo className="h-10 w-24 dark:invert-0" showText={false} />
              <span className="text-lg font-bold tracking-wider bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                OPENIT SUITE
              </span>
            </Link>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-green-500/30 bg-green-500/10 text-[11px] font-semibold text-green-600 dark:text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              Local Node Active
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-orange-500 dark:hover:text-orange-400 transition-colors">
              Features
            </Link>
            <Link href="#quickstart" className="text-sm font-medium text-muted-foreground hover:text-orange-500 dark:hover:text-orange-400 transition-colors">
              Quick Start
            </Link>
            <Link href="#architecture" className="text-sm font-medium text-muted-foreground hover:text-orange-500 dark:hover:text-orange-400 transition-colors">
              Tech Stack
            </Link>
            <span className="h-4 w-px bg-border" />
            
            {/* Theme Toggle Button */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                title="Toggle Light/Dark Theme"
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
              </Button>
            )}

            <Button variant="ghost" asChild className="gap-2 text-muted-foreground hover:text-foreground hover:bg-muted/50">
              <Link href="https://github.com/jamescasipong/it-management-system" target="_blank">
                <Github className="h-4 w-4" />
                GitHub
              </Link>
            </Button>
            <Button asChild className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white border-0 shadow-md">
              <Link href="/signup-org">
                Launch Dashboard
              </Link>
            </Button>
          </nav>
          
          {/* Mobile Menu Button */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden text-muted-foreground hover:text-foreground hover:bg-muted/50" 
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
          >
            {mobileNavOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
        
        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="container mx-auto md:hidden py-4 px-6 bg-card border-t border-border transition-colors"
            >
              <nav className="flex flex-col gap-4">
                <Link 
                  href="#features" 
                  className="text-sm font-medium text-muted-foreground hover:text-orange-500 transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Features
                </Link>
                <Link 
                  href="#quickstart" 
                  className="text-sm font-medium text-muted-foreground hover:text-orange-500 transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Quick Start
                </Link>
                <Link 
                  href="#architecture" 
                  className="text-sm font-medium text-muted-foreground hover:text-orange-500 transition-colors"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Tech Stack
                </Link>
                
                {mounted && (
                  <Button
                    variant="outline"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="flex items-center justify-between text-foreground border-border"
                  >
                    <span>Theme: {theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
                    {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
                  </Button>
                )}

                <hr className="border-border" />
                <Button variant="outline" asChild className="gap-2 text-foreground border-border hover:bg-muted/50">
                  <Link href="https://github.com/jamescasipong/it-management-system" target="_blank">
                    <Github className="h-4 w-4" />
                    GitHub
                  </Link>
                </Button>
                <Button asChild className="bg-gradient-to-r from-orange-600 to-orange-500 text-white border-0">
                  <Link href="/signup-org" onClick={() => setMobileNavOpen(false)}>
                    Launch Dashboard
                  </Link>
                </Button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="container mx-auto px-6 grid gap-12 lg:grid-cols-12 items-center">
            {/* Left Column: Hero Text */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-4"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-orange-500/20 bg-orange-500/10 text-xs font-semibold text-orange-600 dark:text-orange-400 tracking-wide">
                  <span className="flex h-2 w-2 rounded-full bg-orange-500 animate-ping" />
                  Local Development Node Up & Running
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground">
                  Unified Command for Your{" "}
                  <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-purple-600 dark:to-purple-400 bg-clip-text text-transparent">
                    IT Infrastructure
                  </span>
                </h1>
                <p className="max-w-[620px] text-muted-foreground text-lg md:text-xl leading-relaxed">
                  A professional, local-first dashboard to track hardware assets, monitor live host status, manage employee allocations, and secure operations. MIT Licensed and 100% free.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="flex flex-wrap gap-4"
              >
                <Button size="lg" asChild className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white border-0 shadow-lg px-8 py-6 text-base font-semibold transition-all hover:scale-[1.02]">
                  <Link href="/signup-org" className="flex items-center gap-2">
                    Create New Organization <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-border bg-card/60 hover:bg-muted/60 text-foreground px-8 py-6 text-base transition-all hover:scale-[1.02]">
                  <Link href="#quickstart" className="flex items-center gap-2">
                    <TerminalIcon className="h-4 w-4 text-orange-500" /> Quick Start Setup
                  </Link>
                </Button>
              </motion.div>

              {/* Stats / Highlights */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="pt-6 grid grid-cols-3 gap-6 border-t border-border max-w-[500px]"
              >
                <div>
                  <div className="text-2xl font-bold text-foreground">Local-First</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Postgres Dev</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">100% Free</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">MIT License</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">Resilient</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Redis Fallback</div>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Interactive Mock Dashboard */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 relative"
            >
              {/* Decorative glows behind the card */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-orange-500/10 to-purple-500/20 blur-xl pointer-events-none" />
              
              <div className="relative border border-border rounded-xl bg-card shadow-2xl overflow-hidden backdrop-blur-sm">
                {/* Header panel */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/40">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-red-500/70" />
                    <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
                    <span className="w-3 h-3 rounded-full bg-green-500/70" />
                  </div>
                  <div className="text-xs font-semibold text-muted-foreground font-mono">localhost:3000/dashboard</div>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-muted text-[10px] text-muted-foreground uppercase tracking-wider font-mono">
                    Live Preview
                  </div>
                </div>

                {/* Dashboard grid panel */}
                <div className="p-5 space-y-4">
                  {/* Status Bar */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-lg border border-border bg-muted/20 space-y-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>CPU Uptime</span>
                        <Cpu className="h-3.5 w-3.5 text-orange-500" />
                      </div>
                      <div className="text-lg font-bold text-foreground">99.98%</div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[85%] bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" />
                      </div>
                    </div>
                    
                    <div className="p-3.5 rounded-lg border border-border bg-muted/20 space-y-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Network Load</span>
                        <Activity className="h-3.5 w-3.5 text-purple-500" />
                      </div>
                      <div className="text-lg font-bold text-foreground">12.4 MB/s</div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[45%] bg-gradient-to-r from-purple-500 to-indigo-400 rounded-full" />
                      </div>
                    </div>
                  </div>

                  {/* Device List Mockup */}
                  <div className="p-4 rounded-lg border border-border bg-muted/20 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span>Assigned Hardware Inventory</span>
                      <span className="text-[10px] text-orange-500 hover:underline cursor-pointer">View All</span>
                    </div>
                    <div className="space-y-2">
                      {[
                        { name: "MacBook Pro M3", serial: "SN-9302-AM", tag: "IT Dept", status: "Assigned", statusColor: "text-green-600 dark:text-green-400 bg-green-500/10 border-green-500/20" },
                        { name: "Dell XPS 15", serial: "SN-5832-XP", tag: "Finance", status: "Pending Sign", statusColor: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" },
                        { name: "ThinkPad X1 Carbon", serial: "SN-2859-TP", tag: "HR Team", status: "Surrendered", statusColor: "text-muted-foreground bg-muted border-border" }
                      ].map((device, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded bg-card border border-border text-xs">
                          <div className="flex items-center gap-2">
                            <Laptop className="h-3.5 w-3.5 text-muted-foreground" />
                            <div>
                              <div className="font-semibold text-foreground">{device.name}</div>
                              <div className="text-[10px] text-muted-foreground font-mono">{device.serial}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground font-medium px-1.5 py-0.5 rounded bg-muted">{device.tag}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded border ${device.statusColor}`}>{device.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Terminal emulator */}
                  <div className="rounded-lg border border-border bg-[#090a0f] text-slate-100 overflow-hidden font-mono text-[11px]">
                    <div className="flex items-center justify-between px-3 py-1.5 bg-[#0f111a] text-slate-400 border-b border-slate-800">
                      <span className="flex items-center gap-1.5">
                        <Database className="h-3 w-3 text-orange-500" /> Local Server Node Console
                      </span>
                      <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    </div>
                    <div className="p-3 space-y-1 text-slate-300 min-h-[110px]">
                      <div>$ pnpm run dev</div>
                      <div className="text-slate-500">&gt; it-management-api@dev: tsx watch src/index.ts</div>
                      
                      {terminalStep >= 1 && (
                        <div className="text-green-400">● Server running on http://localhost:3001</div>
                      )}
                      {terminalStep >= 2 && (
                        <div className="text-indigo-400 flex items-center gap-1">
                          ● PostgreSQL connected at localhost:5432
                          <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-900/30 text-indigo-300">!Unravel12345</span>
                        </div>
                      )}
                      {terminalStep >= 3 && (
                        <div className="text-yellow-500">● Redis client connection timeout: bypassed gracefully (Direct DB queries active)</div>
                      )}
                      {terminalStep >= 4 && (
                        <div className="text-slate-400 animate-pulse">&gt; Ready for dashboard requests... █</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 border-t border-border bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-[700px] mx-auto space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                Everything You Need for Unified IT Command
              </h2>
              <p className="text-muted-foreground text-base md:text-lg">
                Ditch outdated spreadsheets. Track assets, manage user sessions, and generate legally-binding PDFs in one integrated hub.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: <Laptop className="h-6 w-6 text-orange-500" />,
                  title: "Hardware Asset Tracker",
                  desc: "Log hardware spec sheets, serial keys, and model values. Link devices directly to individual employee profiles with detailed assignment records."
                },
                {
                  icon: <FileText className="h-6 w-6 text-emerald-500" />,
                  title: "Accountability Forms",
                  desc: "Instantly compile custom accountability forms when assigning computers or gear. Prompt employees to digitally sign on delivery."
                },
                {
                  icon: <Lock className="h-6 w-6 text-indigo-500" />,
                  title: "Secure PDF Audits",
                  desc: "Generate legally binding PDF forms containing dual admin & employee signatures. PDF records are securely generated locally and stored on-disk."
                },
                {
                  icon: <Users className="h-6 w-6 text-rose-500" />,
                  title: "Multi-Tenant Directory",
                  desc: "Support multiple organizations inside a single database. Register admin users, configure settings, and send invite links to managers."
                },
                {
                  icon: <Wifi className="h-6 w-6 text-blue-500" />,
                  title: "Network Monitor",
                  desc: "Monitor status flags across physical hosts or server units. View realtime alerts and trigger desktop notification warnings on failure."
                },
                {
                  icon: <Shield className="h-6 w-6 text-violet-500" />,
                  title: "2FA / Security Center",
                  desc: "Enforce multi-factor verification tokens, secure API gateways, and complete JWT-based middleware sessions for ultimate protection."
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  whileHover={{ y: -6 }}
                  className="flex flex-col p-6 rounded-2xl border border-border/40 dark:border-border/60 bg-card transition-all shadow-sm hover:shadow-md hover:border-orange-500/40 group"
                >
                  <div className="p-3 rounded-xl border border-border/40 bg-muted/50 w-fit mb-5 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Quickstart Section */}
        <section id="quickstart" className="py-20 border-t border-border bg-background">
          <div className="container mx-auto px-6">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-orange-500">Local Installation</div>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                    Up in Minutes. Zero Complex Configurations.
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Set up your database, install dependencies, and run the developer servers on your local machine instantly. All code runs locally without sending data to external servers.
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    { step: "1", title: "Apply database schema to local Postgres", desc: "Migrations construct your local schemas automatically." },
                    { step: "2", title: "Graceful caching fallbacks", desc: "No local Redis container? The API bypasses caches without hanging." },
                    { step: "3", title: "Launch both developer servers", desc: "Hono server executes on 3001, and Next.js listens on 3000." }
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-start">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-orange-500 border border-border">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground text-sm">{item.title}</h4>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quickstart Terminal Card */}
              <div className="border border-slate-800 rounded-xl bg-[#090a0f] text-slate-100 shadow-xl overflow-hidden font-mono text-xs">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-[#0f111a] border-b border-slate-800 text-slate-400">
                  <div className="flex items-center gap-2">
                    <TerminalIcon className="h-4 w-4 text-orange-500" />
                    <span>Developer Quickstart Console</span>
                  </div>
                  <span className="text-[10px] text-slate-500">Windows PowerShell</span>
                </div>

                {/* Commands content */}
                <div className="p-4 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-400">
                      <span># Step 1: Set up local Postgres credentials</span>
                      <button 
                        onClick={() => copyToClipboard('DATABASE_URL="postgresql://postgres:!Unravel12345@localhost:5432/it_management"', "env")}
                        className="text-[10px] text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" /> {copiedText === "env" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-200 overflow-x-auto whitespace-pre font-mono text-[11px]">
                      DATABASE_URL="postgresql://postgres:!Unravel12345@localhost:5432/it_management"
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-400">
                      <span># Step 2: Deploy database migrations locally</span>
                      <button 
                        onClick={() => copyToClipboard('pnpm prisma migrate deploy', "migrate")}
                        className="text-[10px] text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" /> {copiedText === "migrate" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px]">
                      pnpm prisma migrate deploy
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-400">
                      <span># Step 3: Run the local API backend</span>
                      <button 
                        onClick={() => copyToClipboard('cd it-management-api; pnpm run dev', "api")}
                        className="text-[10px] text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" /> {copiedText === "api" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px]">
                      cd it-management-api && pnpm run dev
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-400">
                      <span># Step 4: Run the local Next.js frontend</span>
                      <button 
                        onClick={() => copyToClipboard('cd it-management-system; pnpm run dev', "ui")}
                        className="text-[10px] text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" /> {copiedText === "ui" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-[11px]">
                      cd it-management-system && pnpm run dev
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        <section id="architecture" className="py-20 border-t border-border bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-[700px] mx-auto space-y-4 mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                Modern Stack. Robust Architecture.
              </h2>
              <p className="text-muted-foreground">
                Engineered with leading developer tools to guarantee rapid performance, database type-safety, and seamless reactivity.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: "Next.js 15 App Router", desc: "React server rendering, swift layout transitions, and integrated Route handlers.", icon: <Activity className="h-5 w-5 text-orange-500" /> },
                { title: "Hono.js API", desc: "Ultra-fast backend framework running Hono routers, swagger docs, and custom cors middleware.", icon: <Server className="h-5 w-5 text-indigo-500" /> },
                { title: "Prisma & PostgreSQL", desc: "Strict database schemas with typesafe models, relational cascades, and local indexing.", icon: <Database className="h-5 w-5 text-emerald-500" /> },
                { title: "Tailwind CSS & Framer", desc: "Liquid layout styling with HSL customized color tokens, glassmorphisms, and smooth motion animations.", icon: <Laptop className="h-5 w-5 text-rose-500" /> }
              ].map((stack, i) => (
                <div key={i} className="p-6 rounded-2xl border border-border/40 dark:border-border/60 bg-card space-y-3 shadow-xs hover:shadow-md transition-all">
                  <div className="h-10 w-10 rounded-xl bg-muted/50 border border-border/40 flex items-center justify-center">
                    {stack.icon}
                  </div>
                  <h4 className="font-bold text-foreground text-base">{stack.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{stack.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action (CTA) */}
        <section className="relative py-20 border-t border-border overflow-hidden">
          <div className="container mx-auto px-6 relative z-10 flex flex-col items-center justify-center text-center space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-foreground">
              Launch Your Local IT Dashboard Today
            </h2>
            <p className="max-w-[700px] text-muted-foreground text-base md:text-lg">
              Set up your local organization profile, add employee contacts, register your hardware models, and start tracking assets with full digital audit compliance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button size="lg" asChild className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white border-0 shadow-lg px-10 py-6 text-base font-semibold transition-all hover:scale-[1.02]">
                <Link href="/signup-org">
                  Create Organization Profile
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-border hover:bg-muted/50 text-foreground px-10 py-6 text-base transition-all hover:scale-[1.02]">
                <Link href="/signin-org">
                  Sign In to Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-card">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            <div className="flex flex-col col-span-2 gap-3 lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <Logo className="h-10 w-24 dark:invert-0" showText={false} />
                <span className="text-lg font-extrabold tracking-widest bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                  OPENIT SUITE
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-[280px] leading-relaxed">
                A community-driven, local-first IT asset manager and host monitoring system. 100% free under MIT License.
              </p>
              <div className="mt-4 flex gap-3">
                <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:text-foreground hover:bg-muted">
                  <Link href="https://github.com/jamescasipong/it-management-system" target="_blank">
                    <Github className="h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-foreground text-sm mb-1">Developer Links</h3>
              <Link href="https://github.com/jamescasipong/it-management-system" target="_blank" className="text-xs text-muted-foreground hover:text-orange-500 transition-colors">
                Frontend Repo
              </Link>
              <Link href="https://github.com/jamescasipong/it-management-api" target="_blank" className="text-xs text-muted-foreground hover:text-orange-500 transition-colors">
                API Backend Repo
              </Link>
              <Link href="#quickstart" className="text-xs text-muted-foreground hover:text-orange-500 transition-colors">
                Quick Start guide
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-foreground text-sm mb-1">Local Config</h3>
              <span className="text-xs text-muted-foreground">API Port: 3001</span>
              <span className="text-xs text-muted-foreground">Web Port: 3000</span>
              <span className="text-xs text-muted-foreground">Postgres Port: 5432</span>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-bold text-foreground text-sm mb-1">License</h3>
              <span className="text-xs text-muted-foreground">MIT License</span>
              <span className="text-xs text-muted-foreground">Free to modify</span>
              <span className="text-xs text-muted-foreground">Self-Hosted</span>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-border text-muted-foreground text-xs">
            <p>&copy; {new Date().getFullYear()} OpenIT Suite. Built locally for IT administrators.</p>
            <div className="flex gap-4">
              <Link href="#" className="hover:underline">Privacy Policy</Link>
              <Link href="#" className="hover:underline">Terms of Use</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}