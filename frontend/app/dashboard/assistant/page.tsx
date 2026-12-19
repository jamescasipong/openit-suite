"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Send,
  Bot,
  User,
  CheckCircle2,
  Database,
  Plus,
  MessageSquare,
  Server,
  Brain,
  Lock,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  FileText,
  Trash2,
  Check,
  X,
  ExternalLink,
  ShieldCheck,
  Cpu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import useChangeTitle from "@/hooks/changeTitle";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import apiInstance from "@/lib/api/axios";
import { toast } from "sonner";

interface StepDetail {
  title: string;
  subtitle: string;
  systemTag: string;
  completed: boolean;
}

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  stepperTitle?: string;
  stepsDetail?: StepDetail[];
  sql?: string;
  result?: any;
  intent?: "predefined" | "query" | "general" | "confirmation_required";
  requiresConfirmation?: boolean;
  pendingActionPayload?: {
    actionType: string;
    description: string;
    params: any;
  };
  confirmationStatus?: "pending" | "confirmed" | "cancelled";
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  messages: Message[];
}

const INITIAL_SESSIONS: ChatSession[] = [
  {
    id: "session-1",
    title: "Check asset allocations & status",
    createdAt: new Date(),
    messages: [
      {
        id: "msg-welcome",
        sender: "assistant",
        text: "Hello! I am your IT AI Copilot. I can automate asset creation, employee provisioning, device linkage, assignment audits, or generate custom DB queries.",
        intent: "general"
      }
    ]
  },
  {
    id: "session-2",
    title: "Provision Dell OptiPlex Desktop",
    createdAt: new Date(Date.now() - 3600000),
    messages: [
      {
        id: "s2-m1",
        sender: "user",
        text: "Provision a new Dell Optiplex for engineering"
      },
      {
        id: "s2-m2",
        sender: "assistant",
        text: "I have registered the new Dell Optiplex desktop asset (SN-DELL-9020) and marked it as Available in the IT Asset inventory.",
        intent: "predefined",
        stepperTitle: "Completed 3 steps across 2 systems - 1.4s",
        stepsDetail: [
          { title: "Verifying Admin Permissions", subtitle: "User authentication & RBAC checked", systemTag: "AUTH SERVICE", completed: true },
          { title: "Allocating Serial Number", subtitle: "Generated SN-DELL-9020", systemTag: "ASSET REGISTRY", completed: true },
          { title: "Inserting Asset Record", subtitle: "Stored into PostgreSQL Database", systemTag: "PRISMA DB", completed: true }
        ]
      }
    ]
  }
];

export default function AIAssistantPage() {
  useChangeTitle("AI Assistant");
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>("session-1");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [liveSteps, setLiveSteps] = useState<StepDetail[]>([]);
  const [currentLiveStepIndex, setCurrentLiveStepIndex] = useState(-1);
  const [collapsedStepperMap, setCollapsedStepperMap] = useState<Record<string, boolean>>({});
  const [availableModels, setAvailableModels] = useState<Array<{ id: string; name: string }>>([
    { id: "auto", name: "⚡ Auto (Gemini Cloud + Local Fallback)" },
    { id: "gemini-1.5-flash", name: "☁️ Gemini 1.5 Flash" },
    { id: "qwen2.5-coder:7b", name: "💻 Local GPU: qwen2.5-coder (7B)" },
    { id: "qwen2.5-coder:3b", name: "💻 Local GPU: qwen2.5-coder (3B)" },
    { id: "qwen2.5-coder:1.5b", name: "💻 Local GPU: qwen2.5-coder (1.5B)" },
    { id: "deepseek-r1:8b", name: "💻 Local GPU: deepseek-r1 (8B)" },
    { id: "llama3.2", name: "💻 Local GPU: llama3.2 (3B)" },
    { id: "mistral", name: "💻 Local GPU: mistral (7B)" }
  ]);
  const [selectedModel, setSelectedModel] = useState<string>("auto");
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);

  // Close model dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  // Fetch sessions from Backend PostgreSQL DB on mount
  const fetchBackendSessions = async () => {
    try {
      const response = await apiInstance.get("/ai/sessions");
      if (response.data?.status === "success" && Array.isArray(response.data.sessions)) {
        if (response.data.sessions.length > 0) {
          const formatted = response.data.sessions.map((s: any) => ({
            ...s,
            messages: (s.messages || []).map((m: any) => ({
              ...m,
              pendingActionPayload: m.pendingActionPayload || (m.result?.actionType ? m.result : undefined),
            })),
          }));
          setSessions(formatted);
          setActiveSessionId((prev) => (formatted.some((s: any) => s.id === prev) ? prev : formatted[0].id));
        } else {
          handleCreateNewSession();
        }
      }
    } catch (e) {
      console.error("Failed to fetch backend sessions:", e);
    }
  };

  const fetchAvailableModels = async () => {
    try {
      const response = await apiInstance.get("/ai/models");
      if (response.data?.status === "success" && Array.isArray(response.data.models)) {
        setAvailableModels(response.data.models);
      }
    } catch {}
  };

  useEffect(() => {
    fetchBackendSessions();
    fetchAvailableModels();
  }, []);

  // Descending Auto-scroll on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, liveSteps, currentLiveStepIndex]);

  const handleCreateNewSession = async () => {
    try {
      const res = await apiInstance.post("/ai/sessions", { title: "New IT Task Session" });
      if (res.data?.status === "success" && res.data.session) {
        const newSession = res.data.session;
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
      }
    } catch (e) {
      console.error("Failed to create session on backend", e);
    }
  };

  const toggleStepperCollapse = (msgId: string) => {
    setCollapsedStepperMap((prev) => ({
      ...prev,
      [msgId]: !prev[msgId]
    }));
  };

  const simulateLiveStepper = (steps: StepDetail[], onComplete: () => void) => {
    setLiveSteps(steps);
    setCurrentLiveStepIndex(0);

    let index = 0;
    const interval = setInterval(() => {
      index++;
      if (index < steps.length) {
        setCurrentLiveStepIndex(index);
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setLiveSteps([]);
          setCurrentLiveStepIndex(-1);
          onComplete();
        }, 500);
      }
    }, 900);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userText = textToSend.trim();
    setInput("");

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: userText
    };

    // Append User Message to Active Session locally
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === activeSessionId) {
          const isFirstUserMsg = session.messages.filter((m) => m.sender === "user").length === 0;
          return {
            ...session,
            title: isFirstUserMsg ? userText.slice(0, 32) + (userText.length > 32 ? "..." : "") : session.title,
            messages: [...session.messages, userMsg]
          };
        }
        return session;
      })
    );

    setIsLoading(true);

    // Standard API Call & Live Stepper Pipeline
    const initialSteps: StepDetail[] = [
      { title: "Verifying Request Intent", subtitle: "NLP Intent Classification Engine", systemTag: "AI GATEWAY", completed: true },
      { title: "Checking Schema & Rules", subtitle: "Validating against Registered Tool Specs", systemTag: "SCHEMA CHECK", completed: true },
      { title: "Executing Application Action", subtitle: "Processing deterministic tool execution", systemTag: "TOOL ENGINE", completed: true }
    ];

    try {
      const historyPayload = (activeSession?.messages || []).map((m) => ({
        sender: m.sender,
        text: m.text
      }));

      const response = await apiInstance.post("/ai/chat", {
        message: userText,
        sessionId: activeSessionId,
        selectedModel: selectedModel,
        history: historyPayload
      });
      const data = response.data;

      if (data.status === "success") {
        const generatedSteps: StepDetail[] = (data.steps || []).map((st: any, i: number) => {
          if (typeof st === "object" && st.title) {
            return {
              title: st.title,
              subtitle: st.subtitle || "Completed verification",
              systemTag: st.systemTag || "IT AGENT",
              completed: true
            };
          }
          return {
            title: typeof st === "string" ? st : `Executed step ${i + 1}`,
            subtitle: `Completed verification`,
            systemTag: i === 0 ? "AI AGENT" : i === 1 ? "INTENT ENGINE" : "DATABASE",
            completed: true
          };
        });

        const finalSteps = generatedSteps.length > 0 ? generatedSteps : initialSteps;

        simulateLiveStepper(finalSteps, () => {
          const aiMsg: Message = {
            id: `ai-${Date.now()}`,
            sender: "assistant",
            text: data.response,
            stepperTitle: `Completed ${finalSteps.length} steps across backend services`,
            stepsDetail: finalSteps,
            sql: data.sql,
            result: data.result,
            intent: data.intent,
            requiresConfirmation: data.requiresConfirmation,
            confirmationStatus: data.requiresConfirmation ? "pending" : undefined,
            pendingActionPayload: data.pendingActionPayload,
          };

          setSessions((prev) =>
            prev.map((s) => (s.id === activeSessionId || s.id === data.sessionId ? {
              ...s,
              id: data.sessionId || s.id,
              title: data.sessionTitle || s.title,
              messages: [...s.messages, aiMsg]
            } : s))
          );
          setIsLoading(false);
        });
      } else {
        throw new Error(data.message || "Failed to process request");
      }
    } catch (err: any) {
      const serverMessage = err.response?.data?.message || err.message || "";
      let userFriendlyErr = "The AI Assistant is currently unavailable. Please try again in a few moments.";

      if (serverMessage.includes("rate-limited") || serverMessage.includes("429") || serverMessage.includes("quota") || serverMessage.includes("RESOURCE_EXHAUSTED")) {
        userFriendlyErr = "The AI Assistant is temporarily rate-limited. Please wait a few seconds and try again.";
      } else if (serverMessage.includes("GEMINI_API_KEY")) {
        userFriendlyErr = "GEMINI_API_KEY is missing in backend .env file.";
      } else if (serverMessage && !serverMessage.includes("{") && !serverMessage.includes("Gemini API Error")) {
        userFriendlyErr = serverMessage;
      }

      toast.error(userFriendlyErr);
      setIsLoading(false);

      const errorMsg: Message = {
        id: `ai-err-${Date.now()}`,
        sender: "assistant",
        text: `⚠️ **Service Notice**: ${userFriendlyErr}`,
        intent: "general"
      };

      setSessions((prev) =>
        prev.map((s) => (s.id === activeSessionId ? { ...s, messages: [...s.messages, errorMsg] } : s))
      );
    }
  };

  const handleConfirmAction = async (msgId: string, confirmed: boolean) => {
    const activeMsg = activeSession.messages.find((m) => m.id === msgId);

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === activeSessionId) {
          return {
            ...session,
            messages: session.messages.map((msg) => {
              if (msg.id === msgId) {
                return {
                  ...msg,
                  confirmationStatus: confirmed ? "confirmed" : "cancelled",
                  text: confirmed
                    ? `✅ **Action Confirmed & Executing...**`
                    : `❌ **Action Cancelled**: Operation was aborted by user.`
                };
              }
              return msg;
            })
          };
        }
        return session;
      })
    );

    if (confirmed) {
      if (activeMsg?.pendingActionPayload) {
        try {
          const res = await apiInstance.post("/ai/confirm-action", {
            sessionId: activeSessionId,
            pendingAction: activeMsg.pendingActionPayload,
          });
          if (res.data?.status === "success") {
            toast.success("Action executed successfully!");
            setSessions((prev) =>
              prev.map((session) => {
                if (session.id === activeSessionId) {
                  return {
                    ...session,
                    messages: session.messages.map((msg) =>
                      msg.id === msgId
                        ? { ...msg, text: `✅ **Action Executed**: ${res.data.response}` }
                        : msg
                    ),
                  };
                }
                return session;
              })
            );
          }
        } catch (err: any) {
          toast.error("Failed to execute confirmed action: " + (err.response?.data?.message || err.message));
        }
      } else {
        toast.success("Action confirmed!");
      }
    } else {
      toast.info("Action cancelled by user.");
    }
  };

  return (
    <div className="relative h-screen bg-background text-foreground transition-colors duration-300 flex flex-col font-sans overflow-hidden selection:bg-primary/30">
      {/* Subtle Ambient Background Gradients */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Navbar */}
      <header className="relative z-20 border-b border-border bg-card/80 backdrop-blur-xl h-16 shrink-0 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild className="hover:bg-muted text-muted-foreground hover:text-foreground text-xs">
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <div className="h-5 w-px bg-border" />
          <div className="flex items-center gap-2.5">
            {/* Colorful Logo Badge matching screenshot */}
            <div className="relative w-6 h-6 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-blue-600 p-0.5 flex items-center justify-center shadow-sm">
              <div className="w-full h-full bg-background rounded-full flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
              </div>
            </div>
            <span className="font-semibold text-base text-foreground tracking-tight">IT Agent</span>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-[11px] font-normal px-2">
              Gemini 2.0 Flash-Lite
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="relative z-10 flex-1 flex h-[calc(100vh-4rem)] overflow-hidden">

        {/* LEFT SIDEBAR: Fixed, non-scrolling except Previous Conversations list */}
        <aside className="w-72 border-r border-border bg-card/40 backdrop-blur-md flex flex-col justify-between shrink-0 hidden md:flex h-full overflow-hidden">
          {/* Static Top Controls & Menu */}
          <div className="p-4 space-y-4 shrink-0">
            {/* New Conversation Button */}
            <Button
              onClick={handleCreateNewSession}
              className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border justify-start gap-2.5 shadow-sm h-10 text-xs font-medium rounded-xl"
            >
              <Plus className="w-4 h-4 text-primary" />
              New conversation
            </Button>
          </div>

          {/* PREVIOUS CONVERSATIONS LIST: ONLY THIS SECTION SCROLLS IN SIDEBAR */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 space-y-2">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 block sticky top-0 bg-card/40 backdrop-blur-md py-1 z-10">
              Previous Conversations
            </span>
            <div className="space-y-1">
              {sessions.map((s) => {
                const isActive = s.id === activeSessionId;
                return (
                  <button
                    key={s.id}
                    onClick={() => setActiveSessionId(s.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition-all text-left group ${isActive
                        ? "bg-primary/15 text-primary font-semibold border border-primary/30"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      }`}
                  >
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                    <span className="truncate flex-1">{s.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* User Profile Footer: Fixed at bottom */}
          <div className="p-4 border-t border-border flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-semibold text-xs">
              AD
            </div>
            <div className="flex flex-col text-xs">
              <span className="font-medium text-foreground">IT Administrator</span>
              <span className="text-[10px] text-muted-foreground">Tenant Admin</span>
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN AREA: Chat Console */}
        <section className="flex-1 flex flex-col bg-background justify-between relative h-full overflow-hidden">

          {/* Header Bar with Model Selector */}
          <div className="px-6 py-3 border-b border-border/60 flex items-center justify-between bg-card/40 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-xs font-semibold text-foreground truncate max-w-xs">{activeSession.title}</span>
            </div>

            <div className="flex items-center gap-2 relative" ref={modelDropdownRef}>
              <span className="text-[11px] font-medium text-muted-foreground hidden sm:inline">AI Engine:</span>
              <button
                type="button"
                onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                className="bg-card hover:bg-muted/70 border border-border text-foreground text-xs font-medium rounded-xl px-3 py-1.5 flex items-center gap-2 transition-all shadow-xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/50"
              >
                <Cpu className="w-3.5 h-3.5 text-primary" />
                <span className="truncate max-w-[200px]">
                  {availableModels.find((m) => m.id === selectedModel)?.name || selectedModel}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${isModelDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {isModelDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-card/95 backdrop-blur-xl border border-border/80 rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in-50 zoom-in-95">
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-muted-foreground border-b border-border/40">
                    Select Inference Source
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1">
                    {availableModels.map((m) => {
                      const isSelected = m.id === selectedModel;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSelectedModel(m.id);
                            setIsModelDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                            isSelected
                              ? "bg-primary/15 text-primary font-semibold"
                              : "text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <span className="truncate pr-2">{m.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Messages List - Full width scroll container so scrollbar sits at far right edge */}
          <div
            ref={chatScrollContainerRef}
            className="flex-1 overflow-y-auto w-full scrollbar-thin"
          >
            <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-8">
            {activeSession.messages.map((m) => {
              const isUser = m.sender === "user";
              const isCollapsed = collapsedStepperMap[m.id];

              return (
                <div key={m.id} className={`flex flex-col space-y-3 ${isUser ? "items-end" : "items-start"}`}>

                  {/* USER BUBBLE: Brand Orange/Blue Pill design */}
                  {isUser ? (
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 dark:from-blue-600 dark:to-blue-700 text-white rounded-2xl rounded-tr-xs px-5 py-2.5 text-sm shadow-md max-w-lg font-medium leading-relaxed">
                      {m.text}
                    </div>
                  ) : (
                    /* AI ASSISTANT RESPONSE BLOCK */
                    <div className="w-full space-y-4 text-foreground">

                      {/* Logo / Header indicator */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-blue-600 p-0.5 flex items-center justify-center">
                          <div className="w-full h-full bg-background rounded-full flex items-center justify-center">
                            <Sparkles className="w-3 h-3 text-primary" />
                          </div>
                        </div>
                        {m.stepperTitle && (
                          <button
                            onClick={() => toggleStepperCollapse(m.id)}
                            className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium hover:underline transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{m.stepperTitle}</span>
                            {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>

                      {/* STEPPER VERTICAL PIPELINE (Matches screenshot layout) */}
                      {m.stepsDetail && m.stepsDetail.length > 0 && !isCollapsed && (
                        <div className="pl-3 py-2 space-y-4 border-l-2 border-border ml-2.5 my-3">
                          {m.stepsDetail.map((sd, idx) => (
                            <div key={idx} className="relative pl-6 flex items-start justify-between group">
                              {/* Step circle node */}
                              <div className="absolute -left-[17px] top-0.5 w-6 h-6 rounded-full bg-background border-2 border-primary flex items-center justify-center">
                                <Check className="w-3 h-3 text-primary" />
                              </div>

                              <div className="flex flex-col">
                                <span className="text-sm font-semibold text-foreground">{sd.title}</span>
                                <span className="text-xs text-muted-foreground">{sd.subtitle}</span>
                              </div>

                              {/* Agency / System Tag Badge */}
                              <div className="flex items-center gap-1.5 bg-muted/60 border border-border rounded-full px-2.5 py-0.5">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{sd.systemTag}</span>
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* AI Response Text */}
                      <div className="text-sm leading-relaxed text-card-foreground bg-card border border-border rounded-2xl p-4 max-w-2xl whitespace-pre-line shadow-sm">
                        {m.text
                          .replace(/^###\s+/gm, "")
                          .replace(/\*\*([^*]+)\*\*/g, "$1")
                          .replace(/^\*\s+/gm, "• ")}

                        {/* Custom Card Payload Renderings */}
                        {m.intent === "predefined" && m.result && m.result.statusCounts && (
                          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-border pt-4">
                            <div className="p-3 bg-muted/40 rounded-xl border border-border">
                              <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Total Devices</span>
                              <span className="text-xl font-bold text-foreground">{m.result.devicesCount}</span>
                            </div>
                            <div className="p-3 bg-muted/40 rounded-xl border border-border">
                              <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Employees</span>
                              <span className="text-xl font-bold text-foreground">{m.result.employeesCount}</span>
                            </div>
                            {m.result.statusCounts.map((s: any, idx: number) => (
                              <div key={idx} className="p-3 bg-muted/40 rounded-xl border border-border">
                                <span className="text-[10px] text-muted-foreground uppercase font-semibold block">{s.status}</span>
                                <span className="text-xl font-bold text-primary">{s._count}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Custom Assigned Hardware Card Rendering */}
                        {m.result?.assignedDevices && Array.isArray(m.result.assignedDevices) && m.result.assignedDevices.length > 0 && (
                          <div className="mt-3 border-t border-border pt-3 space-y-2">
                            <span className="text-xs font-semibold text-foreground block">Assigned Hardware ({m.result.assignedDevices.length} items):</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {m.result.assignedDevices.map((d: any, idx: number) => (
                                <div key={idx} className="p-3 bg-muted/40 rounded-xl border border-border text-xs flex items-center justify-between">
                                  <div>
                                    <div className="font-semibold text-foreground">{d.brand} {d.model || d.type}</div>
                                    <div className="text-[10px] text-muted-foreground font-mono">S/N: {d.serialNumber || 'N/A'}</div>
                                  </div>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium border border-primary/20">{d.type}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Custom Query Results Table Rendering */}
                        {m.intent === "query" && Array.isArray(m.result) && m.result.length > 0 && (
                          <div className="mt-3 border-t border-border pt-3 space-y-2">
                            <span className="text-xs font-semibold text-foreground block">Query Output ({m.result.length} records):</span>
                            <div className="bg-muted/30 rounded-xl border border-border overflow-x-auto p-2">
                              <table className="w-full text-left text-xs">
                                <thead>
                                  <tr className="border-b border-border text-muted-foreground">
                                    {Object.keys(m.result[0]).map((key) => (
                                      <th key={key} className="p-2 uppercase text-[10px] font-semibold tracking-wider">{key}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {m.result.map((row: any, rIdx: number) => (
                                    <tr key={rIdx} className="border-b border-border/50 hover:bg-muted/50 text-foreground">
                                      {Object.values(row).map((val: any, cIdx: number) => (
                                        <td key={cIdx} className="p-2 font-mono text-[11px] truncate max-w-[200px]">
                                          {typeof val === "object" ? JSON.stringify(val) : String(val ?? "-")}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* CONFIRMATION PROMPT DIALOG FOR DESTRUCTIVE ACTIONS */}
                      {m.requiresConfirmation && m.confirmationStatus === "pending" && (
                        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl max-w-md space-y-3">
                          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-xs">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Confirmation Required</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            This operation modifies or removes records from your IT database. Are you sure you want to proceed?
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <Button
                              size="sm"
                              onClick={() => handleConfirmAction(m.id, true)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs px-3 rounded-lg"
                            >
                              <Check className="w-3.5 h-3.5 mr-1" />
                              Confirm Action
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleConfirmAction(m.id, false)}
                              className="border-border text-muted-foreground hover:bg-muted h-8 text-xs px-3 rounded-lg"
                            >
                              <X className="w-3.5 h-3.5 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* LIVE STEPPER DURING GENERATION */}
            {isLoading && liveSteps.length > 0 && (
              <div className="space-y-4 text-foreground">
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-blue-600 p-0.5 flex items-center justify-center animate-pulse">
                    <div className="w-full h-full bg-background rounded-full flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-primary" />
                    </div>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">Putting it all together...</span>
                </div>

                <div className="pl-3 py-2 space-y-4 border-l-2 border-border ml-2.5">
                  {liveSteps.map((sd, idx) => {
                    const isCurrent = idx === currentLiveStepIndex;
                    const isPassed = idx < currentLiveStepIndex;

                    return (
                      <div key={idx} className="relative pl-6 flex items-start justify-between">
                        <div className={`absolute -left-[17px] top-0.5 w-6 h-6 rounded-full bg-background border-2 flex items-center justify-center ${isPassed ? "border-primary text-primary" : isCurrent ? "border-primary text-primary animate-pulse" : "border-border text-muted-foreground"
                          }`}>
                          {isPassed ? <Check className="w-3 h-3" /> : <div className="w-2 h-2 rounded-full bg-primary" />}
                        </div>

                        <div className="flex flex-col">
                          <span className={`text-sm font-semibold ${isCurrent ? "text-primary" : isPassed ? "text-foreground" : "text-muted-foreground"}`}>
                            {sd.title}
                          </span>
                          <span className="text-xs text-muted-foreground">{sd.subtitle}</span>
                        </div>

                        <div className="flex items-center gap-1.5 bg-muted/60 border border-border rounded-full px-2.5 py-0.5">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{sd.systemTag}</span>
                          {isPassed && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
            </div>
          </div>

          {/* INPUT BAR */}
          <div className="p-4 md:p-6 bg-card/70 border-t border-border backdrop-blur-xl">
            <div className="max-w-4xl mx-auto">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(input);
                }}
                className="relative bg-background border border-border rounded-2xl p-2.5 shadow-lg focus-within:border-primary/50 transition-all"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="IT Agent is ready to assist..."
                  disabled={isLoading}
                  className="bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground text-sm h-10 px-3"
                />

                <div className="flex items-center justify-between pt-2 px-3 border-t border-border/50 mt-1">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-[11px]">Pro tip: Ask to create, assign, or delete assets</span>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl w-9 h-9 p-0 flex items-center justify-center shadow-md transition-all shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
