"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Custom hook to change and lock document title to OPENIT SUITE - {title}
export default function useChangeTitle(title: string) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const targetTitle = `OPENIT SUITE - ${title}`;

    const updateTitle = () => {
      if (document.title !== targetTitle) {
        document.title = targetTitle;
      }
      const metaTag = document.querySelector('meta[name="description"]');
      if (metaTag) {
        metaTag.setAttribute('content', targetTitle);
      }
    };

    // Immediate title set
    updateTitle();

    // Observe title tag changes to prevent Next.js Head Manager from reverting title
    const titleEl = document.querySelector('title');
    let observer: MutationObserver | null = null;

    if (titleEl) {
      observer = new MutationObserver(() => {
        if (document.title !== targetTitle) {
          document.title = targetTitle;
        }
      });
      observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }

    // Safety fallback timer for async route transitions
    const timeoutId = setTimeout(updateTitle, 300);

    return () => {
      clearTimeout(timeoutId);
      observer?.disconnect();
    };
  }, [title, pathname, searchParams]);
}
