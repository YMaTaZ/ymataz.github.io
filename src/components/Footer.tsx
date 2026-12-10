import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import { Link } from "react-router";
import { DOWNLOAD_ASSETS, EXTERNAL_LINKS, PROFILE } from "../data/profile";
import { EmailCopyButton } from "./EmailCopyButton";

export function Footer() {
  return (
    <footer className="border-t-[1.5px] border-ink-title bg-paper-alt text-ink-body">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8">
          <div className="md:col-span-4 flex flex-col justify-between gap-4 border-t border-rule pt-4">
            <div>
              <div className="text-[20px] font-bold text-ink-title">
                {PROFILE.name} · {PROFILE.year}
              </div>
              <p className="mt-2 text-[15px] text-ink-body">
                {PROFILE.education}（{PROFILE.graduation}）· {PROFILE.cities}
              </p>
              <p className="mt-1 text-[13px] text-ink-muted">
                {PROFILE.languageNote}
              </p>
            </div>
            <div className="text-[13px] text-ink-muted">
              <Link to="/about" className="swiss-link font-bold">
                查看能力总览与个人边界说明
              </Link>
            </div>
          </div>

          <div className="md:col-span-4 border-t border-rule pt-4">
            <h2 className="text-[14px] font-bold text-ink-title mb-3">
              在线可交互站与开源仓库
            </h2>
            <ul className="space-y-2.5 text-[14px]">
              {EXTERNAL_LINKS.map((item) => (
                <li key={item.url} className="flex flex-col">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-ink-title hover:text-accent transition-colors w-fit"
                  >
                    <span className="tabular-nums">{item.label}</span>
                    <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                  </a>
                  <span className="text-[13px] text-ink-muted">{item.note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 border-t border-rule pt-4 flex flex-col justify-between gap-6">
            <div>
              <h2 className="text-[14px] font-bold text-ink-title mb-3">
                联系与资料下载
              </h2>
              <EmailCopyButton />
              <div className="mt-3">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[14px] font-bold text-ink-title hover:text-accent transition-colors"
                >
                  <span>{PROFILE.githubHandle}</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {DOWNLOAD_ASSETS.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.href}
                  download={doc.filename}
                  className="min-h-[44px] px-3 py-2 border border-rule bg-plate inline-flex items-center justify-between gap-2 text-[13px] font-bold text-ink-title hover:border-accent hover:text-accent transition-colors"
                >
                  <span className="truncate">{doc.title}</span>
                  <span className="inline-flex items-center gap-1 shrink-0 text-ink-muted tabular-nums">
                    {doc.size}
                    <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
