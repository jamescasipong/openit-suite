# Feature Notification System

## Overview

The Feature Notification System is a modular component designed to highlight new features to users when they are added to the application. It consists of two main components:

1. **FeatureNotification Component**: A popup that automatically appears when users visit the application, showing them any unseen features.
2. **WhatsNew Button**: A button in the navigation bar that users can click to view all features, with a red dot indicator for unseen features.

## Features

- Tracks which features users have seen via localStorage
- Shows unseen features automatically on initial load
- Allows users to manually check all features via the WhatsNew button
- Respects user preferences by not showing the popup again for 7 days after dismissal
- Includes detailed information about each feature with optional "Learn More" links
- Displays badges to categorize features (Security, Enhancement, etc.)

## How to Add a New Feature

To add a new feature to be highlighted to users:

1. Open `lib/feature-notifications.ts`
2. Add a new feature object to the `newFeatures` array:

```typescript
{
  id: "unique-feature-id",
  title: "Feature Title",
  description: "Detailed description of the new feature.",
  learnMoreUrl: "/optional-link-to-more-info",
  badge: "Feature Category",
  date: "Month DD, YYYY"
}
```

3. Add an icon for the feature in both component files:

```typescript
// In featureIcons object
"unique-feature-id": <YourIcon className="h-5 w-5 text-color-600" />
```

## Implementation Details

### 1. Feature Definition

Features are defined in a central location (`lib/feature-notifications.ts`) for easy maintenance:

```typescript
export interface Feature {
  id: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
  learnMoreUrl?: string;
  badge?: string;
  date: string;
}

export const newFeatures: Feature[] = [
  // Feature definitions...
];
```

### 2. State Management

The system uses localStorage to track:
- Which features users have already seen
- When the notification was last dismissed

```typescript
// In localStorage:
// 'seenFeatures': { "feature-id-1": true, "feature-id-2": true, ... }
// 'featureNotificationDismissed': timestamp
```

### 3. Helper Hook

The `useFeatureNotifications` hook provides utility functions:

```typescript
const {
  getSeenFeatures,          // Get all seen features
  markFeaturesSeen,         // Mark specific features as seen
  markAllFeaturesSeen,      // Mark all features as seen
  wasNotificationDismissed, // Check if notification was recently dismissed
  dismissNotification,      // Dismiss the notification
  getUnseenFeatures,        // Get all unseen features
  getUnseenCount            // Get count of unseen features
} = useFeatureNotifications();
```

## Testing

A test page is available at `/test-feature-notifications` where you can:

- View the current state of feature notifications
- Test marking features as seen
- Test dismissing notifications
- Reset all feature notifications
- View real-time state updates

## Best Practices

1. **Keep Feature Descriptions Concise**: Focus on benefits, not technical details.
2. **Use Consistent Categories**: Stick to established badge categories (Security, Enhancement, etc.).
3. **Provide Learn More Links**: For features that may require additional explanation.
4. **Use Clear Feature IDs**: Make them descriptive and kebab-case (`feature-name`).
5. **Set Realistic Dates**: Use actual release dates for better user understanding.

## Troubleshooting

If feature notifications aren't appearing as expected:

1. Check browser localStorage to verify if features are marked as seen
2. Check if notification has been dismissed within the last 7 days
3. Ensure new features have been added correctly to the `newFeatures` array
4. Verify the components are properly imported and used in the application

You can use the test page at `/test-feature-notifications` to debug issues.
