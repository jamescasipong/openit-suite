"use client";

export interface Feature {
  id: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
  learnMoreUrl?: string;
  badge?: string;
  date: string;
}

/**
 * Feature Notification System
 * Developed and maintained by James Casipong
 * GitHub: https://github.com/jamescasipong
 * LinkedIn: https://www.linkedin.com/in/jamescasipong/
 * 
 * A system to highlight new features to users when they are added to the application.
 */

// Feature definitions in a central place
export const newFeatures: Feature[] = [
  {
    id: "totp",
    title: "Two-Factor Authentication (2FA)",
    description: "Enhance your account security with Two-Factor Authentication using popular authenticator apps like Microsoft Authenticator or Google Authenticator.",
    learnMoreUrl: "/settings?tab=security",
    badge: "Security",
    date: "August 15, 2025"
  },
  {
    id: "sessions",
    title: "Device Session Logs",
    description: "Monitor all devices currently signed in to your account. See information about browser, device type, location, and last activity time.",
    learnMoreUrl: "/settings?tab=sessions",
    badge: "Security",
    date: "August 15, 2025"
  },
  {
    id: "departments",
    title: "Department Management Improvements",
    description: "Improved department management with ability to edit and delete departments. Department employee counts are now visible in the department list.",
    learnMoreUrl: "/asset-manager/department",
    badge: "Enhancement",
    date: "August 16, 2025"
  },
  {
    id: "refresh-token",
    title: "Improved Security with Refresh Tokens",
    description: "We've enhanced our authentication system with refresh tokens for better security and seamless user experience without frequent logins.",
    badge: "Security",
    date: "August 16, 2025"
  }
];

// 7 days in milliseconds
export const NOTIFICATION_EXPIRY = 7 * 24 * 60 * 60 * 1000;

export const useFeatureNotifications = () => {
  // Get seen features from localStorage
  const getSeenFeatures = (): Record<string, boolean> => {
    if (typeof window === 'undefined') return {};
    
    const storedSeenFeatures = localStorage.getItem('seenFeatures');
    return storedSeenFeatures ? JSON.parse(storedSeenFeatures) : {};
  };

  // Mark features as seen
  const markFeaturesSeen = (featureIds: string[]) => {
    if (typeof window === 'undefined') return;
    
    const seenFeatures = getSeenFeatures();
    
    featureIds.forEach(id => {
      seenFeatures[id] = true;
    });
    
    localStorage.setItem('seenFeatures', JSON.stringify(seenFeatures));
  };

  // Mark all features as seen
  const markAllFeaturesSeen = () => {
    if (typeof window === 'undefined') return;
    
    const allSeen = newFeatures.reduce((acc, feature) => {
      acc[feature.id] = true;
      return acc;
    }, {} as Record<string, boolean>);
    
    localStorage.setItem('seenFeatures', JSON.stringify(allSeen));
  };

  // Check if notification was dismissed
  const wasNotificationDismissed = (): boolean => {
    if (typeof window === 'undefined') return false;
    
    const storedDismissedTimestamp = localStorage.getItem('featureNotificationDismissed');
    
    if (!storedDismissedTimestamp) return false;
    
    const timestamp = parseInt(storedDismissedTimestamp, 10);
    const now = Date.now();
    
    return now - timestamp < NOTIFICATION_EXPIRY;
  };

  // Dismiss notification
  const dismissNotification = () => {
    if (typeof window === 'undefined') return;
    
    const now = Date.now();
    localStorage.setItem('featureNotificationDismissed', now.toString());
  };

  // Get unseen features
  const getUnseenFeatures = (): Feature[] => {
    const seenFeatures = getSeenFeatures();
    return newFeatures.filter(feature => !seenFeatures[feature.id]);
  };

  // Get count of unseen features
  const getUnseenCount = (): number => {
    return getUnseenFeatures().length;
  };

  return {
    getSeenFeatures,
    markFeaturesSeen,
    markAllFeaturesSeen,
    wasNotificationDismissed,
    dismissNotification,
    getUnseenFeatures,
    getUnseenCount,
  };
};
