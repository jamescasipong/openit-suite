// client-wrapper.tsx
"use client";
import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getMySignature } from "./settings/action";
import { NotificationsProvider } from "@/hooks/useNotifications";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { FeatureNotification } from "@/components/feature-notification";
import AuthChecker from "@/components/AuthChecker";
import { setupAxiosInterceptor } from "@/lib/axios-interceptor";
import { Provider } from "react-redux";
import { store } from "@/store";

const queryClient = new QueryClient();

// Setup axios interceptor once
if (typeof window !== 'undefined') {
  setupAxiosInterceptor();
}

interface ClientWrapperProps {
  children: React.ReactNode;
}

function ClientWrapperInner({ children }: { children: React.ReactNode }) {
  const pathName = usePathname();
  const router = useRouter();

  const excludedFromSignatureCheckAndNotifications = [
    "/signin-org",
    "/signup-org",
    "/forgot-password",
    "/reset-password",
    "/home",
    "/verify",
    "/404",
    "/asset-manager/signature"
  ];

  const shouldFetchSignature =
    (pathName.startsWith("/dashboard") || pathName.startsWith("/asset-manager")) &&
    !pathName.startsWith("/asset-manager/signature");

  const { data: signatureData, isLoading: signatureLoading } = useQuery({
    queryKey: ["userSignature"],
    queryFn: async () => {
      console.log(`ClientWrapperInner: Fetching signature...`);
      return await getMySignature();
    },
    enabled: shouldFetchSignature,
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (shouldFetchSignature && !signatureLoading && signatureData) {
      if (signatureData.error) {
        console.error("ClientWrapperInner: Signature fetch returned an error:", signatureData.details || signatureData.message);
        
        const errorMessage = signatureData.details || signatureData.message || '';
        if (errorMessage.includes("Authentication failed") || errorMessage.includes("Unauthorized") || 
            errorMessage.includes("401")) {
          console.log("ClientWrapperInner: Authentication failed, redirecting to login");
          router.push("/signin-org");
          return;
        }
        
        router.push("/settings?message=create-signature");
      } else if (!signatureData?.data?.signatureUrl) {
        console.log("ClientWrapperInner: Signature data received, but signatureUrl is missing. Redirecting.");
        router.push("/settings?message=create-signature");
      }
    }
  }, [signatureData, signatureLoading, shouldFetchSignature, router]);

  // Handle loading state: only block the UI when transitioning to dashboard/asset-manager
  // and we don't have the signature loaded in cache.
  if (shouldFetchSignature && signatureLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#090a0f] text-slate-200">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-orange-500 border-solid"></div>
          <span className="text-slate-400 text-lg">Initializing environment...</span>
        </div>
      </div>
    );
  }

  const shouldWrapWithNotifications =
    !excludedFromSignatureCheckAndNotifications.some((a) => pathName.startsWith(a));

  return (
    <>
      {shouldWrapWithNotifications ? (
        <NotificationsProvider>
          {children}
          <FeatureNotification />
        </NotificationsProvider>
      ) : (
        <>
          {children}
          {/* Show feature notifications even on pages without regular notifications */}
          {!pathName.startsWith('/signin-org') && 
           !pathName.startsWith('/signup-org') && 
           !pathName.startsWith('/forgot-password') && 
           !pathName.startsWith('/reset-password') && !pathName.startsWith('/asset-manager/signature') && (
            <FeatureNotification />
          )}
        </>
      )}
    </>
  );
}

export default function ClientWrapper({ children }: ClientWrapperProps) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthChecker>
          <ClientWrapperInner>{children}</ClientWrapperInner>
        </AuthChecker>
      </QueryClientProvider>
    </Provider>
  );
}