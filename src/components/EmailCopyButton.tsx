import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";
import { cn } from "@/lib/utils";
import { soundEngine } from "@/lib/soundEngine";

interface EmailCopyButtonProps {
  theme?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function EmailCopyButton({
  theme = "light",
  compact = false,
  className = "",
}: EmailCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    soundEngine.playTick();
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const isDark = theme === "dark";

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-3", className)}>
      <a
        href={`mailto:${PROFILE.email}`}
        className={cn(
          "font-sans font-semibold text-[15px] tabular-nums min-h-[44px] inline-flex items-center underline underline-offset-4 decoration-1 transition-colors",
          isDark
            ? "text-[#F2EEE8] decoration-[#F2EEE8]/30 hover:text-[#D88A66] hover:decoration-[#D88A66]"
            : "text-[#15120F] decoration-[#15120F]/30 hover:text-[#924B2B] hover:decoration-[#924B2B]"
        )}
      >
        {PROFILE.email}
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`复制邮箱 ${PROFILE.email}`}
        className={cn(
          "min-h-[44px] sm:min-h-[38px] px-3.5 inline-flex items-center gap-1.5 border text-[13px] font-semibold tracking-wide transition-colors cursor-pointer",
          isDark
            ? "border-[#F2EEE8]/25 bg-[#161412] text-[#F2EEE8] hover:border-[#D88A66] hover:text-[#D88A66]"
            : "border-[#15120F]/25 bg-[#F6F2EB] text-[#15120F] hover:border-[#924B2B] hover:text-[#924B2B]"
        )}
      >
        {copied ? (
          <>
            <Check
              size={14}
              weight="bold"
              className={isDark ? "text-[#D88A66]" : "text-[#924B2B]"}
              aria-hidden="true"
            />
            <span className={isDark ? "text-[#D88A66]" : "text-[#924B2B]"}>
              已复制
            </span>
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
