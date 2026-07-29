import type React from "react";
import Link from "next/link";
import { UserNav } from "@/components/shared/user-nav";
import { Logo } from "@/components/ui/logo";
import MainSectionProfile from "./components/main-section-profile";
import { getUser } from "@/lib/dal";
import { Suspense } from "react";
import Loading from "./loading";

export default async function ProfilePage() {
  const user = await getUser();


  return (
    <div className="flex min-h-screen flex-col">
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
                className="font-medium text-primary transition-colors hover:text-primary"
              >
                Profile
              </Link>
              <Link
                href="/settings"
                className="font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Settings
              </Link>
            </nav>
          </div>
          <UserNav />
        </div>
      </header>
      <Suspense fallback={<Loading/>}>
        {" "}
        <MainSectionProfile profile={user} />
      </Suspense>
    </div>
  );
}
