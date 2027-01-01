"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { absolute } from "@/lib/seo";
import { feedbackUrl } from "@/lib/site";

/** Opens the feedback form with the current page filled in. */
export function FeedbackLink({ className, children, label, tip }: { className?: string; children: ReactNode; label?: string; tip?: string }) {
  const path = usePathname() ?? "/";
  return (
    <a href={feedbackUrl(absolute(path))} target="_blank" rel="noreferrer" aria-label={label} data-tip={tip} className={className} onClick={() => track("feedback_open", { page: path })}>
      {children}
    </a>
  );
}
