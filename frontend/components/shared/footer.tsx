import Link from "next/link";

export default function Footer() {
  return <footer className="py-6 border-t">
    <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
      <p className="text-center text-sm text-muted-foreground md:text-left">
        &copy; {new Date().getFullYear()} IT Management Suite. All rights
        reserved.
      </p>
      <div className="flex gap-4">
        <Link
          href="/help"
          className="text-sm text-muted-foreground hover:underline"
        >
          Help
        </Link>
        <Link
          href="/privacy"
          className="text-sm text-muted-foreground hover:underline"
        >
          Privacy
        </Link>
        <Link
          href="/terms"
          className="text-sm text-muted-foreground hover:underline"
        >
          Terms
        </Link>
      </div>
    </div>
  </footer>
}
