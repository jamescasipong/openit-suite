import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import Link from "next/link";

export default function AuthHeader() {
  return (
    <header className="container py-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-semibold text-lg">IT Management Suite</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-muted-foreground text-sm">
            Remember your password?
          </span>
          <Button variant="outline" asChild>
            <Link href="/signin">Sign In</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
