"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Lightbulb,
  Key, 
  ShieldCheck, 
  Laptop, 
  Pencil, 
  Trash2, 
  RefreshCw,
  Github,
  Linkedin
} from "lucide-react";
import Link from "next/link";
import { Feature, newFeatures, useFeatureNotifications } from "@/lib/feature-notifications";

// Icons for the features
const featureIcons: Record<string, React.ReactNode> = {
  "totp": <Key className="h-5 w-5 text-blue-600" />,
  "sessions": <Laptop className="h-5 w-5 text-green-600" />,
  "departments": <Pencil className="h-5 w-5 text-amber-600" />,
  "refresh-token": <RefreshCw className="h-5 w-5 text-purple-600" />
};

export function WhatsNewButton() {
  const [open, setOpen] = useState(false);
  const [unseenCount, setUnseenCount] = useState<number>(0);
  
  const {
    getUnseenCount,
    markAllFeaturesSeen
  } = useFeatureNotifications();
  
  // Update seen features in localStorage when dialog is closed
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    
    if (!isOpen) {
      // Mark all features as seen
      markAllFeaturesSeen();
      setUnseenCount(0);
    }
  };
  
  // Load unseen count on client side
  useEffect(() => {
    // We need to wait until after hydration to get the count from localStorage
    const timer = setTimeout(() => {
      setUnseenCount(getUnseenCount());
    }, 0);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Lightbulb className="h-5 w-5 mr-1" />
          What's New
          {unseenCount > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            What's New
          </DialogTitle>
          <DialogDescription>
            Recent features and improvements to the IT Management System
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 my-4">
          {newFeatures.map((feature: Feature) => (
            <div key={feature.id} className="border rounded-lg p-4 bg-card">
              <div className="flex items-start">
                <div className="p-2 rounded-full bg-muted">
                  {featureIcons[feature.id]}
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{feature.title}</h3>
                    <div className="flex items-center gap-2">
                      {feature.badge && (
                        <Badge variant="secondary">
                          {feature.badge}
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {feature.date}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {feature.description}
                  </p>
                  {feature.learnMoreUrl && (
                    <div className="mt-3">
                      <Button asChild variant="link" className="p-0 h-auto text-sm" onClick={() => setOpen(false)}>
                        <Link href={feature.learnMoreUrl}>
                          Learn more
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-4 border-t text-xs text-center text-muted-foreground">
          <p>Feature notification system maintained by James Casipong</p>
          <div className="flex justify-center gap-4 mt-1">
            <a 
              href="https://www.linkedin.com/in/jamescasipong/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors flex items-center gap-1"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>
            <a 
              href="http://github.com/jamescasipong" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors flex items-center gap-1"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
