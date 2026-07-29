"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Key, 
  ShieldCheck, 
  Laptop, 
  Pencil, 
  Trash2, 
  RefreshCw,
  AlertTriangle,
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

export function FeatureNotification() {
  const [open, setOpen] = useState(false);
  const { 
    getUnseenFeatures,
    markAllFeaturesSeen,
    wasNotificationDismissed,
    dismissNotification
  } = useFeatureNotifications();

  const unseenFeatures = getUnseenFeatures();
  const shouldShowNotification = !wasNotificationDismissed();

  useEffect(() => {
    // Show notification after a short delay to not interrupt initial page load
    if (unseenFeatures.length > 0 && shouldShowNotification) {
      const timer = setTimeout(() => {
        setOpen(true);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [unseenFeatures.length, shouldShowNotification]);

  const handleDismiss = () => {
    markAllFeaturesSeen();
    dismissNotification();
    setOpen(false);
  };

  // If all features have been seen or notification was recently dismissed, don't render anything
  if (unseenFeatures.length === 0 || !shouldShowNotification) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            New Features Available!
          </DialogTitle>
          <DialogDescription>
            Check out these new features we've added to improve your experience.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 my-4">
          {unseenFeatures.map((feature: Feature) => (
            <div key={feature.id} className="border rounded-lg p-4 bg-card">
              <div className="flex items-start">
                <div className="p-2 rounded-full bg-muted">
                  {featureIcons[feature.id]}
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{feature.title}</h3>
                    {feature.badge && (
                      <Badge variant="secondary" className="ml-2">
                        {feature.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {feature.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Added: {feature.date}
                  </p>
                  {feature.learnMoreUrl && (
                    <div className="mt-3">
                      <Button asChild variant="link" className="p-0 h-auto text-sm">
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
          <Button onClick={handleDismiss}>
            Dismiss
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
