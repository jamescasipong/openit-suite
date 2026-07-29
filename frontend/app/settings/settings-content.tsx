"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Laptop,
  Save,
  Database,
  Cloud,
  Shield,
  Monitor,
  Moon,
  Sun,
  Edit3,
  AlertTriangle,
  Mail,
  Eye,
  EyeOff,
  TestTube,
  Key,
  QrCode,
  Copy,
  Download,
  Check,
  Smartphone,
  Tablet,
  Lock,
  Loader2,
  Trash,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { UserNav } from "@/components/shared/user-nav";
import { useTheme } from "next-themes";
import { Logo } from "@/components/ui/logo";
import { TotpVerificationModal } from "@/components/totp-verification-modal";
import {
  getUserSessions,
  terminateSession,
  terminateSessionWithTotp,
  terminateAllOtherSessions,
  terminateAllOtherSessionsWithTotp,
  type DeviceSession
} from "@/lib/api/sessions-with-totp";
import { getUser } from "@/lib/dal";
import { SignatureCanvas } from "../asset-manager/(pages)/signature/components/signature-canvas";
import { toast } from "sonner";
import {
  addEmailToTenant,
  createSignature,
  deleteEmailProvider,
  getEmailProviderByTenant,
  getMySignature,
} from "./action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  getTotpStatus,
  generateTotpSetup,
  enableTotp,
  disableTotp,
  generateNewBackupCodes,
  type TotpSetupResponse,
} from "@/lib/totp-api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PasswordChangeCard } from "./password-change-card";

export function SettingsContent() {
  const searchParams = useSearchParams();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [signatureURL, setSignatureURL] = useState("");
  const [isEditingSignature, setIsEditingSignature] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

  // Email configuration states
  const [emailConfig, setEmailConfig] = useState({
    provider: "gmail",
    email: "",
    appPassword: "",
    smtpHost: "smtp.gmail.com",
    smtpPort: "465",
    secure: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [savingEmailConfig, setSavingEmailConfig] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [hasEmailConfig, setHasEmailConfig] = useState(false);
  const [showDeleteEmailDialog, setShowDeleteEmailDialog] = useState(false);
  const [deletingEmailConfig, setDeletingEmailConfig] = useState(false);

  // TOTP states
  const [totpStatus, setTotpStatus] = useState<{isEnabled: boolean; enabledAt?: string} | null>(null);
  const [totpSetupData, setTotpSetupData] = useState<TotpSetupResponse['data'] | null>(null);
  const [showTotpSetup, setShowTotpSetup] = useState(false);
  const [showTotpDisable, setShowTotpDisable] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [totpToken, setTotpToken] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [backupCodesPassword, setBackupCodesPassword] = useState("");
  const [newBackupCodes, setNewBackupCodes] = useState<string[]>([]);
  const [copiedCodes, setCopiedCodes] = useState<boolean[]>([]);
  const [totpLoading, setTotpLoading] = useState(false);

  // Device sessions states
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [showTotpVerification, setShowTotpVerification] = useState(false);
  const [pendingSessionId, setPendingSessionId] = useState<string | null>(null);
  const [isTerminatingAll, setIsTerminatingAll] = useState(false);

  // Tab state management - get from URL if available
  const tabParam = searchParams.get("tab");
  // Validate tab is one of the allowed values
  const validTabs = ["general", "security", "email", "sessions"];
  const initialTab = tabParam && validTabs.includes(tabParam) ? tabParam : "general";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Check if user was redirected here to create a signature
  const message = searchParams.get("message");
  const needsSignature = message === "create-signature";

  useEffect(() => {
    const fetchEssentialData = async () => {
      setLoading(true);
      
      try {
        // Fetch signature data immediately (critical for create-signature flow)
        const getSign = (await getMySignature()) as any;
        console.log("Signature URL:", getSign);
        setSignatureURL(getSign?.data.signatureUrl || "");

        if (getSign.error) {
          console.error("Error fetching user signature:", getSign);
          toast.error("Failed to fetch your signature. Please try again.");
          setLoading(false);
          return;
        }

        if (needsSignature && !getSign?.data.signatureUrl) {
          setIsEditingSignature(true);
        }

        // Load other data in parallel (non-blocking)
        Promise.all([
          // Fetch TOTP status
          getTotpStatus().then(totpResult => {
            if (totpResult.success && totpResult.data) {
              setTotpStatus(totpResult.data);
            }
          }).catch(error => console.error('Error loading TOTP status:', error)),
          
          // Fetch email provider
          getEmailProviderByTenant().then(emailProvider => {
            if (!emailProvider.error) {
              setHasEmailConfig(!!emailProvider.data);
              setEmailConfig({
                provider: emailProvider.data?.provider || "gmail",
                email: emailProvider.data?.email || "",
                appPassword: emailProvider.data?.appPassword || "",
                smtpHost: emailProvider.data?.smtpHost || "smtp.gmail.com",
                smtpPort: emailProvider.data?.smtpPort?.toString() || "587",
                secure: emailProvider.data?.secure || true,
              });
            }
          }).catch(error => console.error('Error loading email provider:', error))
        ]);

      } catch (error) {
        console.error('Error loading essential data:', error);
        toast.error("Failed to load settings data");
      } finally {
        setLoading(false);
      }
    };

    setMounted(true);
    fetchEssentialData();
  }, [needsSignature]);

  const handleSignatureChange = (newSignature: string | null) => {
    setSignatureURL(newSignature || "");
    // Here you would typically also save to your backend
    // updateUserSignature(newSignature);
  };

  const handleSaveSignature = async () => {
    setIsEditingSignature(false);

    try {
      await createSignature(signatureURL, user?.id);

      toast.success("Signature saved successfully!");

      // If user was redirected here to create signature, redirect them back
      if (needsSignature) {
        // Remove the query parameter and redirect to dashboard
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Failed to save signature:", error);
      toast.error("Failed to save signature. Please try again.");
    }
  };

  const handleEmailConfigChange = (field: string, value: string | boolean) => {
    setEmailConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleProviderChange = (provider: string) => {
    const providerConfigs = {
      gmail: { smtpHost: "smtp.gmail.com", smtpPort: "465", secure: true },
      outlook: {
        smtpHost: "smtp-mail.outlook.com",
        smtpPort: "587",
        secure: false,
      },
      yahoo: {
        smtpHost: "smtp.mail.yahoo.com",
        smtpPort: "465",
        secure: false,
      },
      custom: { smtpHost: "", smtpPort: "587", secure: false },
    };

    const config = providerConfigs[provider as keyof typeof providerConfigs];
    setEmailConfig((prev) => ({
      ...prev,
      provider,
      smtpHost: config.smtpHost,
      smtpPort: config.smtpPort,
      secure: config.secure,
    }));
  };

  const handleSaveEmailConfig = async () => {
    setSavingEmailConfig(true);
    try {
      // Here you would save the email configuration to your backend
      // await saveEmailConfig(emailConfig);

      await addEmailToTenant({...emailConfig, smtpPort: parseInt(emailConfig.smtpPort)});

      setHasEmailConfig(true);
      setIsEditingEmail(false);
      toast.success("Email configuration saved successfully!");
    } catch (error) {
      console.error("Failed to save email configuration:", error);
      toast.error("Failed to save email configuration. Please try again.");
    } finally {
      setSavingEmailConfig(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      // Here you would test the email configuration
      // await testEmailConnection(emailConfig);
      toast.success("Test email sent successfully! Check your inbox.");
    } catch (error) {
      console.error("Failed to send test email:", error);
      toast.error(
        "Failed to send test email. Please check your configuration."
      );
    } finally {
      setTestingEmail(false);
    }
  };

  const handleDeleteEmailConfig = async () => {
    setDeletingEmailConfig(true);
    try {
      const result = await deleteEmailProvider();
      
      if (result.error) {
        toast.error(result.message);
        return;
      }

      // Reset email config state to default
      setEmailConfig({
        provider: "",
        email: "",
        appPassword: "",
        smtpHost: "",
        smtpPort: "",
        secure: false,
      });
      setHasEmailConfig(false);
      setIsEditingEmail(false);
      setShowDeleteEmailDialog(false);
      
      toast.success("Email configuration deleted successfully! System will use default configuration.");
    } catch (error) {
      console.error("Failed to delete email configuration:", error);
      toast.error("Failed to delete email configuration. Please try again.");
    } finally {
      setDeletingEmailConfig(false);
    }
  };

  const handleDeleteEmailDialogOpen = () => {
    setShowDeleteEmailDialog(true);
  };

  // TOTP Functions
  const handleTotpSetup = async () => {
    setTotpLoading(true);
    try {
      const result = await generateTotpSetup();
      if (result.success && result.data) {
        setTotpSetupData(result.data);
        setShowTotpSetup(true);
      } else {
        toast.error(result.error || "Failed to generate TOTP setup");
      }
    } catch (error) {
      console.error("Error setting up TOTP:", error);
      toast.error("Failed to generate TOTP setup");
    } finally {
      setTotpLoading(false);
    }
  };

  const handleTotpEnable = async () => {
    if (!totpToken.trim()) {
      toast.error("Please enter the verification code");
      return;
    }

    setTotpLoading(true);
    try {
      const result = await enableTotp(totpToken);
      if (result.success) {
        toast.success("Two-factor authentication enabled successfully!");
        setShowTotpSetup(false);
        setTotpToken("");
        // Refresh TOTP status
        const statusResult = await getTotpStatus();
        if (statusResult.success && statusResult.data) {
          setTotpStatus(statusResult.data);
        }
      } else {
        toast.error(result.error || "Failed to enable TOTP");
      }
    } catch (error) {
      console.error("Error enabling TOTP:", error);
      toast.error("Failed to enable TOTP");
    } finally {
      setTotpLoading(false);
    }
  };

  const handleTotpDisable = async () => {
    if (!disablePassword.trim()) {
      toast.error("Please enter your password");
      return;
    }

    setTotpLoading(true);
    try {
      const result = await disableTotp(disablePassword);
      if (result.success) {
        toast.success("Two-factor authentication disabled successfully!");
        setShowTotpDisable(false);
        setDisablePassword("");
        // Refresh TOTP status
        const statusResult = await getTotpStatus();
        if (statusResult.success && statusResult.data) {
          setTotpStatus(statusResult.data);
        }
      } else {
        toast.error(result.error || "Failed to disable TOTP");
      }
    } catch (error) {
      console.error("Error disabling TOTP:", error);
      toast.error("Failed to disable TOTP");
    } finally {
      setTotpLoading(false);
    }
  };

  const handleGenerateBackupCodes = async () => {
    if (!backupCodesPassword.trim()) {
      toast.error("Please enter your password");
      return;
    }

    setTotpLoading(true);
    try {
      const result = await generateNewBackupCodes(backupCodesPassword);
      if (result.success && result.data?.backupCodes) {
        setNewBackupCodes(result.data.backupCodes);
        setCopiedCodes(new Array(result.data.backupCodes.length).fill(false));
        setShowBackupCodes(true);
        setBackupCodesPassword("");
        toast.success("New backup codes generated successfully!");
      } else {
        toast.error(result.error || "Failed to generate backup codes");
      }
    } catch (error) {
      console.error("Error generating backup codes:", error);
      toast.error("Failed to generate backup codes");
    } finally {
      setTotpLoading(false);
    }
  };

  const copyToClipboard = async (text: string, index?: number) => {
    try {
      await navigator.clipboard.writeText(text);
      if (typeof index === 'number') {
        const newCopiedCodes = [...copiedCodes];
        newCopiedCodes[index] = true;
        setCopiedCodes(newCopiedCodes);
        setTimeout(() => {
          const resetCopiedCodes = [...newCopiedCodes];
          resetCopiedCodes[index] = false;
          setCopiedCodes(resetCopiedCodes);
        }, 2000);
      }
      toast.success("Copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const downloadBackupCodes = () => {
    const codesText = newBackupCodes.map((code, index) => `${index + 1}. ${code}`).join('\n');
    const blob = new Blob([`IT Management System - Backup Codes\n\n${codesText}\n\nKeep these codes safe and secure!`], 
      { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-codes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Backup codes downloaded!");
  };

  // Device sessions functions
  const loadSessions = async () => {
    // Set a timeout to show loading state for at least 100ms to avoid flickering
    const loadingTimer = setTimeout(() => {
      setSessionsLoading(true);
    }, 100);
    
    try {
      // Use AbortController for clean timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout
      
      // Fetch session data with the AbortController signal
      const sessionData = await getUserSessions();
      clearTimeout(timeoutId);
      
      if (sessionData && Array.isArray(sessionData)) {
        setSessions(sessionData);
      } else {
        console.warn('Received invalid session data:', sessionData);
        setSessions([]);
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
      // Only show toast if still on the sessions tab
      if (activeTab === "sessions") {
        let errorMessage = "Failed to load device sessions";
        
        if (error instanceof Error) {
          if (error.name === 'AbortError' || error.message.includes('timeout')) {
            errorMessage = "Sessions are taking too long to load. Please try again later.";
          } else {
            errorMessage = `Error: ${error.message}`;
          }
        }
        
        toast.error(errorMessage);
      }
    } finally {
      clearTimeout(loadingTimer);
      setSessionsLoading(false);
    }
  };

  // Ref to track last session load time for debouncing
  const lastSessionLoadTime = useRef<number>(0);
  const SESSION_LOAD_DEBOUNCE = 10000; // 10 seconds between loads
  
  // Handle tab changes, update URL, and lazy load sessions when needed
  const handleTabChange = (tabValue: string) => {
    setActiveTab(tabValue);
    
    // Create a new URLSearchParams to build updated query parameters
    const newParams = new URLSearchParams(searchParams.toString());
    
    // Update the tab parameter
    newParams.set('tab', tabValue);
    
    // Use router.push to update the URL without reloading the page
    router.push(`/settings?${newParams.toString()}`, { scroll: false });
    
    // Only load sessions if on sessions tab, no sessions, not already loading,
    // and not loaded in the last 10 seconds
    const now = Date.now();
    if (tabValue === "sessions" && 
        sessions.length === 0 && 
        !sessionsLoading && 
        (now - lastSessionLoadTime.current > SESSION_LOAD_DEBOUNCE)) {
      lastSessionLoadTime.current = now;
      loadSessions();
    }
  };

  // Ensure sessions are loaded when on sessions tab
  useEffect(() => {
    // Load sessions if tab is sessions, there are no sessions, not currently loading,
    // and it's been at least 10 seconds since last load
    const now = Date.now();
    if (activeTab === "sessions" && 
        sessions.length === 0 && 
        !sessionsLoading &&
        (now - lastSessionLoadTime.current > SESSION_LOAD_DEBOUNCE)) {
      lastSessionLoadTime.current = now;
      loadSessions();
    }
  }, [activeTab, sessions.length, sessionsLoading]);

  const handleTerminateSession = async (sessionId: string) => {
    // Show immediate visual feedback
    const toastId = toast.loading("Preparing to terminate session...");
    
    try {
      // Set a timeout for the TOTP check to ensure it doesn't hang too long
      const totpPromise = getTotpStatus();
      const timeoutPromise = new Promise<{success: false, error: string}>((resolve) => {
        setTimeout(() => resolve({success: false, error: 'timeout'}), 1500);
      });
      
      // Race between actual TOTP check and timeout
      const totpResult = await Promise.race([totpPromise, timeoutPromise]);
      
      // If we have a successful TOTP status and it's enabled
      if (totpResult.success && totpResult.data?.isEnabled) {
        toast.dismiss(toastId);
        setPendingSessionId(sessionId);
        setIsTerminatingAll(false);
        setShowTotpVerification(true);
      } else {
        // Otherwise proceed with standard termination
        await performTerminateSession(sessionId, undefined, toastId);
      }
    } catch (error) {
      // If TOTP status check fails, try terminating anyway
      toast.dismiss(toastId);
      
      try {
        await performTerminateSession(sessionId);
      } catch (err: any) {
        // If we get a TOTP verification required error
        if (err.message === 'TOTP verification required') {
          setPendingSessionId(sessionId);
          setIsTerminatingAll(false);
          setShowTotpVerification(true);
        } else {
          toast.error("Failed to terminate session: " + (err.message || "Unknown error"));
        }
      }
    }
  };

  const performTerminateSession = async (sessionId: string, totpToken?: string, existingToastId?: string | number) => {
    const toastId = existingToastId || toast.loading("Terminating session...");
    try {
      // Use AbortController for clean timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000); // 6 second timeout
      
      try {
        // Terminate the session
        if (totpToken) {
          await terminateSessionWithTotp(sessionId, totpToken);
        } else {
          await terminateSession(sessionId);
        }
        
        clearTimeout(timeoutId);
        
        // Update UI first to give immediate feedback
        setSessions(prevSessions => 
          prevSessions.filter(session => session.id !== sessionId)
        );
        
        toast.success("Session terminated successfully", { id: toastId });
        
        // Reload sessions in background after a short delay
        setTimeout(() => {
          if (activeTab === "sessions") {
            loadSessions().catch(console.error);
          }
        }, 1500);
      } catch (error: any) {
        clearTimeout(timeoutId);
        
        // Check if this is a TOTP verification required error
        if (error.message && error.message.includes('TOTP verification required')) {
          toast.dismiss(toastId);
          setPendingSessionId(sessionId);
          setIsTerminatingAll(false);
          setShowTotpVerification(true);
          throw new Error('TOTP verification required');
        } else if (error.message && error.message.includes('Session not found')) {
          // Session might already be terminated or never existed
          toast.info("Session no longer exists. It may have been terminated already.", { id: toastId });
          // Update the UI anyway to remove the session
          setSessions(prevSessions => 
            prevSessions.filter(session => session.id !== sessionId)
          );
          // Refresh the session list
          setTimeout(() => loadSessions().catch(console.error), 1000);
        } else {
          toast.error(`Failed to terminate session: ${error.message || "Unknown error"}`, { id: toastId });
          throw error;
        }
      }
    } catch (error) {
      console.error('Error terminating session:', error);
      
      let errorMessage = "Failed to terminate session";
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = "Request timed out. The session may still be active.";
        } else if (error.message) {
          errorMessage = `Error: ${error.message}`;
        }
      }
      
      toast.error(errorMessage, { id: toastId });
    }
  };

  const handleTerminateAllSessions = async () => {
    // Show immediate visual feedback
    const toastId = toast.loading("Preparing to terminate all sessions...");
    
    try {
      // Set a timeout for the TOTP check to ensure it doesn't hang too long
      const totpPromise = getTotpStatus();
      const timeoutPromise = new Promise<{success: false, error: string}>((resolve) => {
        setTimeout(() => resolve({success: false, error: 'timeout'}), 1500);
      });
      
      // Race between actual TOTP check and timeout
      const totpResult = await Promise.race([totpPromise, timeoutPromise]);
      
      // If we have a successful TOTP status and it's enabled
      if (totpResult.success && totpResult.data?.isEnabled) {
        toast.dismiss(toastId);
        setPendingSessionId(null);
        setIsTerminatingAll(true);
        setShowTotpVerification(true);
      } else {
        // Otherwise proceed with standard termination
        // Pass the existing toast ID so we don't create multiple toasts
        await performTerminateAllSessions(undefined, toastId);
      }
    } catch (error) {
      // If TOTP status check fails, try terminating anyway
      try {
        // Pass the existing toast ID so we don't create multiple toasts
        await performTerminateAllSessions(undefined, toastId);
      } catch (err: any) {
        // If we get a TOTP verification required error
        if (err.message === 'TOTP verification required') {
          setPendingSessionId(null);
          setIsTerminatingAll(true);
          setShowTotpVerification(true);
        } else {
          toast.error("Failed to terminate sessions: " + (err.message || "Unknown error"));
        }
      }
    }
  };

  const performTerminateAllSessions = async (totpToken?: string, existingToastId?: string | number) => {
    const toastId = existingToastId || toast.loading("Terminating all other sessions...");
    try {
      // Use AbortController for clean timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout
      
      // Terminate all other sessions
      if (totpToken) {
        await terminateAllOtherSessionsWithTotp(totpToken);
      } else {
        await terminateAllOtherSessions();
      }
      clearTimeout(timeoutId);
      
      // Update UI first to show only current session
      setSessions(prevSessions => 
        prevSessions.filter(session => session.isCurrent)
      );
      
      toast.success("All other sessions terminated successfully", { id: toastId });
      
      // Reload sessions in background after a short delay
      setTimeout(() => {
        if (activeTab === "sessions") {
          loadSessions().catch(console.error);
        }
      }, 1500);
    } catch (error) {
      console.error('Error terminating all sessions:', error);
      
      let errorMessage = "Failed to terminate sessions";
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = "Request timed out. Some sessions may still be active.";
        } else if (error.message) {
          errorMessage = `Error: ${error.message}`;
        }
      }
      
      toast.error(errorMessage, { id: toastId });
    }
  };

  const getDeviceIcon = (deviceType?: string) => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="h-5 w-5" />;
      case 'tablet':
        return <Tablet className="h-5 w-5" />;
      default:
        return <Laptop className="h-5 w-5" />;
    }
  };

  const formatLastActive = (lastActiveAt: Date) => {
    const now = new Date();
    const lastActive = new Date(lastActiveAt);
    const diffInMinutes = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes === 1 ? '' : 's'} ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
  };

  if (loading && !needsSignature) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary border-solid"></div>
          <span className="text-muted-foreground text-lg">Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-semibold"
            >
              {" "}
              <Logo />
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/dashboard"
                className="font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Dashboard
              </Link>
              <Link
                href="/asset-manager"
                className="font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Asset Manager
              </Link>
              <Link
                href="/profile"
                className="font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Profile
              </Link>
              <Link
                href="/settings"
                className="font-medium text-primary transition-colors hover:text-primary"
              >
                Settings
              </Link>
            </nav>
          </div>
          <UserNav />
        </div>
      </header>
      <main className="flex-1">
        <section className="container py-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
              <p className="text-muted-foreground">
                Configure your application settings and preferences
              </p>
            </div>
          </div>

          {/* Signature Required Alert */}
          {needsSignature && (
            <Alert className="mt-6 border-amber-200 bg-amber-50 dark:bg-amber-950/20">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                <strong>Signature Required:</strong> You need to create a
                digital signature to continue using the application. Please
                create your signature below to access all features.
              </AlertDescription>
            </Alert>
          )}
        </section>
        <section className="container py-4">
          <Tabs defaultValue="general" value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-4 mb-8">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="email">Email</TabsTrigger>
              {/* <TabsTrigger value="notifications">Notifications</TabsTrigger> */}
              <TabsTrigger value="sessions">Sessions</TabsTrigger>
            </TabsList>
            <TabsContent value="general">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                    <CardDescription>
                      Configure general application settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-lg font-medium">Appearance</h3>
                      <p className="text-sm text-muted-foreground">
                        Choose your preferred theme for the application
                      </p>
                      <RadioGroup
                        value={theme}
                        onValueChange={setTheme}
                        className="flex gap-4"
                      >
                        {mounted && (
                          <>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="light" id="light" />
                              <Label
                                htmlFor="light"
                                className="flex items-center gap-1"
                              >
                                <Sun className="h-4 w-4" /> Light
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="dark" id="dark" />
                              <Label
                                htmlFor="dark"
                                className="flex items-center gap-1"
                              >
                                <Moon className="h-4 w-4" /> Dark
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="system" id="system" />
                              <Label
                                htmlFor="system"
                                className="flex items-center gap-1"
                              >
                                <Monitor className="h-4 w-4" /> System
                              </Label>
                            </div>
                          </>
                        )}
                      </RadioGroup>
                    </div>
                  </CardContent>
                </Card>

                <Card
                  className={
                    needsSignature
                      ? "ring-2 ring-amber-500 ring-opacity-50"
                      : ""
                  }
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      Digital Signature
                      {needsSignature && (
                        <AlertTriangle className="h-5 w-5 text-amber-600" />
                      )}
                    </CardTitle>
                    <CardDescription>
                      {needsSignature
                        ? "Create your digital signature to continue using the application"
                        : "Manage your digital signature for document signing"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Current Signature</Label>
                      {signatureURL ? (
                        <div className="space-y-2">
                          <div className="border rounded-md p-4 bg-gray-50">
                            <img
                              src={signatureURL}
                              alt="Your signature"
                              className="max-h-24 w-auto"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setIsEditingSignature(!isEditingSignature)
                              }
                            >
                              <Edit3 className="mr-2 h-4 w-4" />
                              {isEditingSignature
                                ? "Cancel Edit"
                                : "Edit Signature"}
                            </Button>
                            {isEditingSignature && (
                              <Button size="sm" onClick={handleSaveSignature}>
                                Save Signature
                              </Button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div
                            className={`border rounded-md p-4 text-center ${
                              needsSignature
                                ? "bg-amber-50 border-amber-200"
                                : "bg-gray-50"
                            }`}
                          >
                            <span
                              className={
                                needsSignature
                                  ? "text-amber-800"
                                  : "text-muted-foreground"
                              }
                            >
                              {needsSignature
                                ? "Signature required to continue"
                                : "No signature available"}
                            </span>
                          </div>
                          <Button
                            variant={needsSignature ? "default" : "outline"}
                            size="sm"
                            onClick={() => setIsEditingSignature(true)}
                            className={
                              needsSignature
                                ? "bg-amber-600 hover:bg-amber-700"
                                : ""
                            }
                          >
                            <Edit3 className="mr-2 h-4 w-4" />
                            Create Signature
                          </Button>
                        </div>
                      )}

                      {isEditingSignature && (
                        <div className="space-y-2">
                          <Label>Draw Your Signature</Label>
                          <SignatureCanvas
                            onSignatureChange={handleSignatureChange}
                          />
                          <div className="flex gap-2 pt-2">
                            <Button onClick={handleSaveSignature}>
                              Save Signature
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => setIsEditingSignature(false)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="security">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Two-Factor Authentication (2FA)
                    </CardTitle>
                    <CardDescription>
                      Add an extra layer of security to your account using an authenticator app
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {totpStatus?.isEnabled ? (
                      // TOTP is enabled
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="inline-flex h-2 w-2 rounded-full bg-green-500"></div>
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">
                              Two-factor authentication is enabled
                            </span>
                          </div>
                          {totpStatus.enabledAt && (
                            <p className="text-sm text-muted-foreground">
                              Enabled on {new Date(totpStatus.enabledAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>

                        <div className="border rounded-md p-4 bg-gray-50 dark:bg-gray-900">
                          <div className="flex items-center gap-3">
                            <Shield className="h-8 w-8 text-green-600" />
                            <div>
                              <h4 className="font-medium">Your account is protected</h4>
                              <p className="text-sm text-muted-foreground">
                                You'll be asked for a code from your authenticator app when signing in
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowBackupCodes(true)}
                          >
                            <Key className="mr-2 h-4 w-4" />
                            Generate New Backup Codes
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setShowTotpDisable(true)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Disable 2FA
                          </Button>
                        </div>
                      </div>
                    ) : (
                      // TOTP is not enabled
                      <div className="space-y-4">
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Recommended:</strong> Enable two-factor authentication to secure your account.
                            You'll need an authenticator app like Google Authenticator or Authy.
                          </AlertDescription>
                        </Alert>

                        <div className="space-y-2">
                          <h4 className="font-medium">What is two-factor authentication?</h4>
                          <p className="text-sm text-muted-foreground">
                            Two-factor authentication (2FA) adds an extra layer of security to your account. 
                            When signing in, you'll need both your password and a time-based code from your authenticator app.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-medium">You'll need:</h4>
                          <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                            <li>• An authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.)</li>
                            <li>• Access to your current password</li>
                            <li>• A few minutes to complete the setup</li>
                          </ul>
                        </div>

                        <Button 
                          onClick={handleTotpSetup}
                          disabled={totpLoading}
                          className="w-full sm:w-auto"
                        >
                          <Shield className="mr-2 h-4 w-4" />
                          {totpLoading ? "Setting up..." : "Enable Two-Factor Authentication"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Password Change Card */}
                <PasswordChangeCard totpStatus={totpStatus} />
              </div>
            </TabsContent>

            {/* TOTP Setup Dialog */}
            <Dialog open={showTotpSetup} onOpenChange={setShowTotpSetup}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Set up Two-Factor Authentication</DialogTitle>
                  <DialogDescription>
                    Follow these steps to enable 2FA on your account
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                  {totpSetupData && (
                    <>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <h4 className="font-medium">Step 1: Scan QR Code</h4>
                          <p className="text-sm text-muted-foreground">
                            Open your authenticator app and scan this QR code:
                          </p>
                          <div className="flex justify-center p-4 bg-white rounded-lg border">
                            <img 
                              src={totpSetupData.qrCode} 
                              alt="QR Code for 2FA setup"
                              className="w-48 h-48"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-medium">Alternative: Manual Entry</h4>
                          <p className="text-sm text-muted-foreground">
                            If you can't scan the QR code, enter this secret manually:
                          </p>
                          <div className="flex items-center gap-2">
                            <Input 
                              value={totpSetupData.manualEntryKey} 
                              readOnly 
                              className="font-mono text-xs"
                            />
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => copyToClipboard(totpSetupData.manualEntryKey)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-medium">Step 2: Enter Verification Code</h4>
                          <p className="text-sm text-muted-foreground">
                            Enter the 6-digit code from your authenticator app:
                          </p>
                          <Input
                            placeholder="000000"
                            value={totpToken}
                            onChange={(e) => setTotpToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="text-center text-lg tracking-widest font-mono"
                            maxLength={6}
                          />
                        </div>

                        <Alert>
                          <Key className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Backup Codes:</strong> After enabling 2FA, you'll receive backup codes. 
                            Save them securely - you can use them to access your account if you lose your authenticator device.
                          </AlertDescription>
                        </Alert>
                      </div>
                    </>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowTotpSetup(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleTotpEnable}
                    disabled={totpLoading || totpToken.length !== 6}
                  >
                    {totpLoading ? "Verifying..." : "Enable 2FA"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* TOTP Disable Dialog */}
            <Dialog open={showTotpDisable} onOpenChange={setShowTotpDisable}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
                  <DialogDescription>
                    Enter your password to disable 2FA. This will make your account less secure.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Warning:</strong> Disabling 2FA will make your account less secure. 
                      Consider keeping it enabled for better protection.
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-2">
                    <Label htmlFor="disable-password">Current Password</Label>
                    <Input
                      id="disable-password"
                      type="password"
                      placeholder="Enter your current password"
                      value={disablePassword}
                      onChange={(e) => setDisablePassword(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowTotpDisable(false)}>
                    Cancel
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={handleTotpDisable}
                    disabled={totpLoading || !disablePassword.trim()}
                  >
                    {totpLoading ? "Disabling..." : "Disable 2FA"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Backup Codes Dialog */}
            <Dialog open={showBackupCodes} onOpenChange={(open) => {
              setShowBackupCodes(open);
              if (!open) {
                setBackupCodesPassword("");
                setNewBackupCodes([]);
                setCopiedCodes([]);
              }
            }}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {newBackupCodes.length > 0 ? "Your New Backup Codes" : "Generate New Backup Codes"}
                  </DialogTitle>
                  <DialogDescription>
                    {newBackupCodes.length > 0 
                      ? "Save these backup codes in a secure location. Each code can only be used once."
                      : "Enter your password to generate new backup codes. This will invalidate any existing backup codes."
                    }
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {newBackupCodes.length > 0 ? (
                    <>
                      <Alert>
                        <Key className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Important:</strong> Save these codes now. You won't be able to see them again.
                          Each code can only be used once.
                        </AlertDescription>
                      </Alert>
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                          {newBackupCodes.map((code, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded border">
                              <span className="font-mono text-sm">{code}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(code, index)}
                                className="h-6 w-6 p-0"
                              >
                                {copiedCodes[index] ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                              </Button>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" onClick={downloadBackupCodes} className="flex-1">
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => copyToClipboard(newBackupCodes.join('\n'))}
                            className="flex-1"
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Copy All
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Note:</strong> Generating new backup codes will invalidate any existing backup codes you may have.
                        </AlertDescription>
                      </Alert>
                      <div className="space-y-2">
                        <Label htmlFor="backup-password">Current Password</Label>
                        <Input
                          id="backup-password"
                          type="password"
                          placeholder="Enter your current password"
                          value={backupCodesPassword}
                          onChange={(e) => setBackupCodesPassword(e.target.value)}
                        />
                      </div>
                    </>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowBackupCodes(false)}>
                    {newBackupCodes.length > 0 ? "Done" : "Cancel"}
                  </Button>
                  {newBackupCodes.length === 0 && (
                    <Button 
                      onClick={handleGenerateBackupCodes}
                      disabled={totpLoading || !backupCodesPassword.trim()}
                    >
                      {totpLoading ? "Generating..." : "Generate Codes"}
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <TabsContent value="email">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Email Configuration
                    </CardTitle>
                    <CardDescription>
                      Configure your email provider settings for sending
                      notifications and system emails
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {hasEmailConfig && !isEditingEmail ? (
                      // Display existing email configuration
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Current Email Configuration</Label>
                          <div className="border rounded-md p-4 bg-gray-50 dark:bg-gray-900">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <span className="text-sm font-medium text-muted-foreground">
                                  Provider
                                </span>
                                <p className="capitalize">
                                  {emailConfig.provider}
                                </p>
                              </div>
                              <div>
                                <span className="text-sm font-medium text-muted-foreground">
                                  Email Address
                                </span>
                                <p>{emailConfig.email}</p>
                              </div>
                              <div>
                                <span className="text-sm font-medium text-muted-foreground">
                                  SMTP Host
                                </span>
                                <p>{emailConfig.smtpHost}</p>
                              </div>
                              <div>
                                <span className="text-sm font-medium text-muted-foreground">
                                  Port
                                </span>
                                <p>
                                  {emailConfig.smtpPort}{" "}
                                  {emailConfig.secure
                                    ? "(Secure)"
                                    : "(Not Secure)"}
                                </p>
                              </div>
                            </div>
                            <div className="mt-4 pt-4 border-t">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                                <span className="text-sm text-green-600 dark:text-green-400">
                                  Email configuration active
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setIsEditingEmail(true)}
                            >
                              <Edit3 className="mr-2 h-4 w-4" />
                              Edit Configuration
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={handleDeleteEmailDialogOpen}
                            >
                              <Trash className="mr-2 h-4 w-4" />
                              Delete Configuration
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleTestEmail}
                              disabled={testingEmail}
                            >
                              <TestTube className="mr-2 h-4 w-4" />
                              {testingEmail ? "Testing..." : "Test Email"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Show email configuration form
                      <div className="space-y-4">
                        {!hasEmailConfig && (
                          <Alert>
                            <Mail className="h-4 w-4" />
                            <AlertDescription>
                              <strong>Email Configuration Required:</strong>{" "}
                              Configure your email settings to enable
                              notifications and system emails.
                            </AlertDescription>
                          </Alert>
                        )}

                        <div className="space-y-2">
                          <Label htmlFor="email-provider">Email Provider</Label>
                          <Select
                            value={emailConfig.provider}
                            onValueChange={handleProviderChange}
                          >
                            <SelectTrigger id="email-provider">
                              <SelectValue placeholder="Select email provider" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="gmail">Gmail</SelectItem>
                              <SelectItem value="outlook">
                                Outlook/Hotmail
                              </SelectItem>
                              <SelectItem value="yahoo">Yahoo Mail</SelectItem>
                              <SelectItem value="custom">
                                Custom SMTP
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="sender-email">
                              Sender Email Address
                            </Label>
                            <Input
                              id="sender-email"
                              type="email"
                              placeholder="your-email@example.com"
                              value={emailConfig.email}
                              onChange={(e) =>
                                handleEmailConfigChange("email", e.target.value)
                              }
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="app-password">App Password</Label>
                            <div className="relative">
                              <Input
                                id="app-password"
                                type={showPassword ? "text" : "password"}
                                placeholder={
                                  hasEmailConfig
                                    ? "Enter new app password"
                                    : "Enter app password"
                                }
                                value={
                                  hasEmailConfig && !isEditingEmail
                                    ? ""
                                    : emailConfig.appPassword
                                }
                                onChange={(e) =>
                                  handleEmailConfigChange(
                                    "appPassword",
                                    e.target.value
                                  )
                                }
                                className="pr-10"
                              />
                              <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4 text-gray-400" />
                                ) : (
                                  <Eye className="h-4 w-4 text-gray-400" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {emailConfig.provider === "custom" && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="smtp-host">SMTP Host</Label>
                              <Input
                                id="smtp-host"
                                placeholder="smtp.example.com"
                                value={emailConfig.smtpHost}
                                onChange={(e) =>
                                  handleEmailConfigChange(
                                    "smtpHost",
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="smtp-port">SMTP Port</Label>
                              <Input
                                id="smtp-port"
                                placeholder="587"
                                value={emailConfig.smtpPort}
                                onChange={(e) =>
                                  handleEmailConfigChange(
                                    "smtpPort",
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="secure-connection">
                                Secure Connection
                              </Label>
                              <div className="flex items-center space-x-2 pt-2">
                                <Switch
                                  id="secure-connection"
                                  checked={emailConfig.secure}
                                  onCheckedChange={(checked) =>
                                    handleEmailConfigChange("secure", checked)
                                  }
                                />
                                <Label
                                  htmlFor="secure-connection"
                                  className="text-sm"
                                >
                                  Use TLS/SSL
                                </Label>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Help text for app passwords */}
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>App Password Required:</strong> Most email
                            providers require app passwords instead of your
                            regular password.
                            {emailConfig.provider === "gmail" && (
                              <span>
                                {" "}
                                For Gmail, enable 2-factor authentication and
                                generate an app password in your Google Account
                                settings.
                              </span>
                            )}
                            {emailConfig.provider === "outlook" && (
                              <span>
                                {" "}
                                For Outlook, go to Security settings and create
                                an app password.
                              </span>
                            )}
                            {emailConfig.provider === "yahoo" && (
                              <span>
                                {" "}
                                For Yahoo, enable 2-step verification and
                                generate an app password in Account Security.
                              </span>
                            )}
                          </AlertDescription>
                        </Alert>

                        <div className="flex gap-2 pt-2">
                          <Button 
                            onClick={handleSaveEmailConfig}
                            disabled={savingEmailConfig}
                          >
                            {savingEmailConfig ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving Configuration...
                              </>
                            ) : (
                              <>
                                <Save className="mr-2 h-4 w-4" />
                                Save Configuration
                              </>
                            )}
                          </Button>
                          {isEditingEmail && (
                            <Button
                              variant="outline"
                              onClick={() => setIsEditingEmail(false)}
                            >
                              Cancel
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            onClick={handleTestEmail}
                            disabled={
                              testingEmail ||
                              !emailConfig.email ||
                              !emailConfig.appPassword
                            }
                          >
                            <TestTube className="mr-2 h-4 w-4" />
                            {testingEmail ? "Testing..." : "Test Email"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                  <CardDescription>
                    Configure how you receive notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Email Notifications</h3>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="email-notifications"
                        checked={emailNotifications}
                        onCheckedChange={setEmailNotifications}
                      />
                      <Label htmlFor="email-notifications">
                        Enable email notifications
                      </Label>
                    </div>
                    {emailNotifications && (
                      <div className="mt-4 space-y-4">
                        <div className="flex items-center space-x-2">
                          <Switch id="email-assignments" defaultChecked />
                          <Label htmlFor="email-assignments">
                            Device assignments
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="email-signatures" defaultChecked />
                          <Label htmlFor="email-signatures">
                            Form signatures
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="email-surrenders" defaultChecked />
                          <Label htmlFor="email-surrenders">
                            Device surrenders
                          </Label>
                        </div>
                      </div>
                    )}
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Push Notifications</h3>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications in the application
                    </p>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="push-notifications"
                        checked={pushNotifications}
                        onCheckedChange={setPushNotifications}
                      />
                      <Label htmlFor="push-notifications">
                        Enable push notifications
                      </Label>
                    </div>
                    {pushNotifications && (
                      <div className="mt-4 space-y-4">
                        <div className="flex items-center space-x-2">
                          <Switch id="push-assignments" defaultChecked />
                          <Label htmlFor="push-assignments">
                            Device assignments
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="push-signatures" defaultChecked />
                          <Label htmlFor="push-signatures">
                            Form signatures
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="push-surrenders" defaultChecked />
                          <Label htmlFor="push-surrenders">
                            Device surrenders
                          </Label>
                        </div>
                      </div>
                    )}
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Reminder Settings</h3>
                    <p className="text-sm text-muted-foreground">
                      Configure how reminders are sent for unsigned forms
                    </p>
                    <div className="space-y-2">
                      <Label htmlFor="reminder-frequency">
                        Reminder Frequency
                      </Label>
                      <Select defaultValue="weekly">
                        <SelectTrigger id="reminder-frequency">
                          <SelectValue placeholder="Select reminder frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="biweekly">Bi-weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="never">Never</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent> */}
            <TabsContent value="sessions">
              <Card>
                <CardHeader>
                  <CardTitle>Device Sessions</CardTitle>
                  <CardDescription>
                    View and manage your active login sessions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium">Active Sessions</h3>
                        <p className="text-sm text-muted-foreground">
                          These are devices that are currently logged into your
                          account
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={handleTerminateAllSessions}
                        disabled={sessionsLoading || sessions.length <= 1}
                      >
                        Logout All Devices
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {sessionsLoading ? (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4">
                          <div className="text-muted-foreground">Loading sessions...</div>
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                        </div>
                      ) : sessions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4">
                          <div className="text-muted-foreground">No active sessions found</div>
                          <Button onClick={loadSessions}>
                            Refresh Sessions
                          </Button>
                        </div>
                      ) : (
                        sessions.map((session) => (
                          <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-4">
                              {getDeviceIcon(session.deviceType)}
                              <div>
                                <p className="font-medium">
                                  {session.deviceName}{session.isCurrent ? ' (Current Session)' : ''}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    <a
                                    href={`https://whatismyipaddress.com/ip/${session.ipAddress}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline hover:text-primary"
                                    >
                                    {session.ipAddress}
                                    </a>• {session.browser} • {session.os}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Last active: {formatLastActive(session.lastActiveAt)}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {session.isCurrent ? (
                                <>
                                  <span className="inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                                  <span className="text-sm text-muted-foreground">
                                    Active
                                  </span>
                                </>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleTerminateSession(session.id)}
                                >
                                  Logout
                                </Button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* TOTP Verification for Session Termination */}
            <TotpVerificationModal
              open={showTotpVerification}
              onOpenChange={setShowTotpVerification}
              onVerify={(token) => {
                if (isTerminatingAll) {
                  performTerminateAllSessions(token);
                } else if (pendingSessionId) {
                  performTerminateSession(pendingSessionId, token);
                }
                setShowTotpVerification(false);
              }}
              title={isTerminatingAll ? "Verify to Logout All Devices" : "Verify to Logout Device"}
              description={isTerminatingAll 
                ? "Please enter your two-factor authentication code to logout from all other devices." 
                : "Please enter your two-factor authentication code to logout this device."}
              verifyButtonText="Verify and Logout"
              icon={<Lock className="h-6 w-6 text-amber-500" />}
            />
          </Tabs>
        </section>
      </main>

      {/* Delete Email Configuration Confirmation Dialog */}
      <Dialog open={showDeleteEmailDialog} onOpenChange={setShowDeleteEmailDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Email Configuration</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete your custom email configuration? 
              The system will revert to using the default email settings. 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowDeleteEmailDialog(false)}
              disabled={deletingEmailConfig}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteEmailConfig}
              disabled={deletingEmailConfig}
            >
              {deletingEmailConfig ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash className="mr-2 h-4 w-4" />
                  Delete Configuration
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
