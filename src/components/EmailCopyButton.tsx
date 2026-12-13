import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { PROFILE } from "../data/profile";

interface EmailCopyButtonProps {
  compact?: boolean;
  className?: string;
}

export function EmailCopyButton({
  compact = false,
  className = "",
}: EmailCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className={`inline-flex flex-wrap items-center gap-3 ${className}`}>
      <a
        href={`mailto:${PROFILE.email}`}
        className="swiss-link font-bold text-[15px] tabular-nums min-h-[44px] inline-flex items-center"
      >
        {PROFILE.email}
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`复制邮箱 ${PROFILE.email}`}
        className="min-h-[44px] sm:min-h-[36px] px-3 inline-flex items-center gap-1.5 border border-rule text-[13px] font-bold text-ink-title hover:border-ink-title hover:bg-paper-alt transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check size={14} weight="bold" className="text-accent" aria-hidden="true" />
            <span className="text-accent">已复制</span>
          </>
        ) : (
          <>
            <Copy size={14} weight="regular" aria-hidden="true" />
            <span>{compact ? "复制" : "复制邮箱"}</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `已复制邮箱 ${PROFILE.email}` : ""}
      </span>
    </div>
  );
}
