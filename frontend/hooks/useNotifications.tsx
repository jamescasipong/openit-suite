"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchNotifications } from "@/app/notifications/actions";
import { UnauthorizedError } from '@/errors';
import { useRouter } from 'next/navigation';

type Notification = {
  id: string;
  message: string;
  read: boolean;
  // Add other fields as necessary
};

interface NotificationsContextType {
  notifications: Notification[];
  loading: boolean;
  refetch: () => void;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

interface NotificationsProviderProps {
  children: ReactNode;
}

export const NotificationsProvider: React.FC<NotificationsProviderProps> = ({ children }) => {
  const router = useRouter();

  const fetch = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
    refetchInterval: 30000, // Refetch every 30 seconds (30,000 ms)
  });

  const { data: notifications = [], isLoading: loading, refetch } = fetch;

  React.useEffect(() => {
    if (fetch.isError) {
      router.push('/signin-org');
    }
  }, [fetch.isError, router]);

  return (
    <NotificationsContext.Provider value={{ notifications, loading, refetch } as NotificationsContextType}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationsProvider");
  }
  return context;
};
