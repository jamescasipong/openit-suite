"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useFeatureNotifications } from "@/lib/feature-notifications";
import { Github, Linkedin } from "lucide-react";

export default function FeatureNotificationsTestPage() {
  /**
   * Feature Notification System
   * Developed and maintained by James Casipong
   * GitHub: https://github.com/jamescasipong
   * LinkedIn: https://www.linkedin.com/in/jamescasipong/
   */
  const {
    getSeenFeatures,
    markFeaturesSeen,
    markAllFeaturesSeen,
    wasNotificationDismissed,
    dismissNotification,
    getUnseenFeatures,
    getUnseenCount
  } = useFeatureNotifications();
  
  const [unseenCount, setUnseenCount] = useState(0);
  const [unseenFeatures, setUnseenFeatures] = useState<Array<any>>([]);
  const [isDismissed, setIsDismissed] = useState(false);
  const [allFeaturesSeen, setAllFeaturesSeen] = useState({});
  
  // Update state when component mounts
  useEffect(() => {
    refreshState();
  }, []);
  
  // Function to refresh all state values
  const refreshState = () => {
    setUnseenCount(getUnseenCount());
    setUnseenFeatures(getUnseenFeatures());
    setIsDismissed(wasNotificationDismissed());
    setAllFeaturesSeen(getSeenFeatures());
  };
  
  // Reset all feature notifications
  const resetFeatureNotifications = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('seenFeatures');
      localStorage.removeItem('featureNotificationDismissed');
      refreshState();
    }
  };
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Feature Notifications Test Page</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current State</CardTitle>
            <CardDescription>Current state of feature notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium">Unseen Features Count:</p>
                <p className="text-2xl font-bold">{unseenCount}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium">Notification Dismissed:</p>
                <p className="text-lg">{isDismissed ? "Yes" : "No"}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium">Seen Features:</p>
                <pre className="text-xs bg-muted p-2 rounded-md overflow-auto max-h-40">
                  {JSON.stringify(allFeaturesSeen, null, 2)}
                </pre>
              </div>
              
              <div>
                <p className="text-sm font-medium">Unseen Features:</p>
                <pre className="text-xs bg-muted p-2 rounded-md overflow-auto max-h-40">
                  {JSON.stringify(unseenFeatures, null, 2)}
                </pre>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={refreshState}>Refresh State</Button>
          </CardFooter>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
            <CardDescription>Test feature notification functionality</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => {
                dismissNotification();
                refreshState();
              }}
              variant="outline" 
              className="w-full"
            >
              Dismiss Notification
            </Button>
            
            <Button 
              onClick={() => {
                markAllFeaturesSeen();
                refreshState();
              }}
              variant="outline" 
              className="w-full"
            >
              Mark All Features As Seen
            </Button>
            
            {unseenFeatures.length > 0 && (
              <Button 
                onClick={() => {
                  markFeaturesSeen([unseenFeatures[0].id]);
                  refreshState();
                }}
                variant="outline" 
                className="w-full"
              >
                Mark First Unseen Feature As Seen
              </Button>
            )}
            
            <Button 
              onClick={resetFeatureNotifications}
              variant="destructive" 
              className="w-full"
            >
              Reset All Feature Notifications
            </Button>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8 space-y-4">
        <p className="text-sm text-muted-foreground">
          This test page allows you to interact with the feature notification system.
          You can view the current state of feature notifications and perform actions to test the functionality.
        </p>
        
        <div className="border-t pt-4 text-center">
          <p className="text-sm font-medium">Feature Notification System</p>
          <p className="text-xs text-muted-foreground">Developed and maintained by James Casipong</p>
          <div className="flex justify-center gap-4 mt-2">
            <a 
              href="https://www.linkedin.com/in/jamescasipong/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs hover:text-primary transition-colors flex items-center gap-1"
            >
              <Linkedin className="h-3 w-3" />
              LinkedIn
            </a>
            <a 
              href="http://github.com/jamescasipong" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs hover:text-primary transition-colors flex items-center gap-1"
            >
              <Github className="h-3 w-3" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
