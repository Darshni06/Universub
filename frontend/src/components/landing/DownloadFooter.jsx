import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { SITE_CONFIG } from '../../config/site';
import { NAV_LINKS } from '../../data/content';
import { BrandLogo } from './BrandLogo';

export function DownloadFooter() {
  const [copiedSha, setCopiedSha] = useState(false);
  const [copiedPs, setCopiedPs] = useState(false);

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    if (type === 'sha') {
      setCopiedSha(true);
      toast.success('SHA-256 copied');
      setTimeout(() => setCopiedSha(false), 2500);
    } else {
      setCopiedPs(true);
      toast.success('PowerShell command copied');
      setTimeout(() => setCopiedPs(false), 2500);
    }
  };

  return (
    <div className="bg-[#1D080F] text-white pt-10">
      {/* Chartreuse Download Card */}
      <section id="download" className="px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="rounded-[34px] bg-[#C8E61C] text-[#1D080F] p-7 sm:p-14 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Download Action */}
            <div className="lg:col-span-6 space-y-6">
              <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#5E1A2E]">
                {SITE_CONFIG.version.toUpperCase()} · UNIVERSUB-WINDOWS.ZIP
              </p>

              <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[0.95] tracking-tight uppercase">
                TURN ON
                <span className="block font-editorial italic font-normal lowercase text-[#5E1A2E] text-5xl sm:text-6xl my-1">
                  subtitles
                </span>
                FOR
                <span className="block">EVERYTHING.</span>
              </h2>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href={SITE_CONFIG.downloadUrl}
                  className="inline-flex items-center gap-3 rounded-full bg-[#5E1A2E] hover:bg-[#491223] text-white font-bold text-sm pl-6 pr-2.5 py-2.5 shadow-lg transition-all"
                >
                  <span>Download {SITE_CONFIG.zipFilename}</span>
                  <span className="w-8 h-8 rounded-full bg-[#C8E61C] text-[#1D080F] flex items-center justify-center">
                    <Download className="w-4 h-4" />
                  </span>
                </a>

                <a
                  href={SITE_CONFIG.releasesUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1D080F]/35 hover:border-[#1D080F] text-[#1D080F] font-semibold text-sm px-5 py-3 transition-colors"
                >
                  <span>Release notes</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <ul className="space-y-1.5 text-xs sm:text-sm font-medium text-[#1D080F]/85 pt-2">
                <li>✓ Windows (WASAPI loopback)</li>
                <li>✓ No GPU needed — runs on CPU</li>
                <li>✓ No internet while subtitling</li>
              </ul>
            </div>

            {/* Right Dark Burgundy Checksum Box */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-[#5E1A2E] text-[#F1C5C9] p-6 sm:p-8 space-y-5 shadow-xl">
                <p className="text-xs sm:text-sm font-medium text-white">
                  Verify your download before running it:
                </p>

                {/* SHA-256 Box */}
                <div className="rounded-2xl bg-[#360E1A] border border-[#F1C5C9]/15 p-4">
                  <p className="font-code text-[10px] tracking-[0.18em] uppercase text-[#F1C5C9]/55 mb-2">
                    SHA-256
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <code className="font-code text-xs text-white break-all">
                      {SITE_CONFIG.sha256}
                    </code>
                    <button
                      onClick={() => copyText(SITE_CONFIG.sha256, 'sha')}
                      className="w-10 h-10 rounded-xl bg-[#C8E61C] hover:bg-[#d6f32d] text-[#1D080F] flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                      aria-label="Copy SHA-256 hash"
                    >
                      {copiedSha ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* PowerShell Command Box */}
                <div className="rounded-2xl bg-[#360E1A] border border-[#F1C5C9]/15 p-4">
                  <p className="font-code text-[10px] tracking-[0.18em] uppercase text-[#F1C5C9]/55 mb-2">
                    POWERSHELL
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <code className="font-code text-xs text-white break-all">
                      {SITE_CONFIG.powershellCommand}
                    </code>
                    <button
                      onClick={() =>
                        copyText(SITE_CONFIG.powershellCommand, 'ps')
                      }
                      className="w-10 h-10 rounded-xl bg-[#C8E61C] hover:bg-[#d6f32d] text-[#1D080F] flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                      aria-label="Copy PowerShell command"
                    >
                      {copiedPs ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="font-code text-[11px] text-[#F1C5C9]/60">
                  The hash printed must match the one above exactly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with Outlined UNIVERSUB Wordmark */}
      <footer className="mt-20 pt-10 pb-10 px-5 sm:px-8 max-w-6xl mx-auto overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <BrandLogo className="w-9 h-9" />
            <p className="text-xs sm:text-sm text-[#F1C5C9]/70 max-w-xs leading-snug">
              Real-time multilingual subtitles for system audio. Offline, on
              CPU.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {NAV_LINKS.filter((l) => l.label !== 'Languages' && l.label !== 'Roadmap').map(
              (link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-full border border-[#F1C5C9]/20 hover:border-[#F1C5C9]/50 px-4 py-1.5 text-xs text-[#F1C5C9]/80 transition-colors"
                >
                  {link.label}
                </a>
              )
            )}
            <a
              href="#download"
              className="rounded-full border border-[#F1C5C9]/20 hover:border-[#F1C5C9]/50 px-4 py-1.5 text-xs text-[#F1C5C9]/80 transition-colors"
            >
              Download
            </a>
            <a
              href={SITE_CONFIG.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F1C5C9] hover:bg-white text-[#1D080F] font-bold px-4 py-1.5 text-xs transition-colors"
            >
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* Giant Outlined UNIVERSUB Wordmark */}
        <div className="mt-12 select-none pointer-events-none text-center overflow-hidden">
          <span
            className="font-display font-extrabold text-[14.5vw] leading-[0.85] tracking-tight uppercase block"
            style={{
              color: 'transparent',
              WebkitTextStroke: '1.5px rgba(241, 197, 201, 0.18)',
            }}
          >
            UNIVERSUB
          </span>
        </div>

        <div className="mt-8 pt-6 border-t border-[#F1C5C9]/10 flex flex-col sm:flex-row items-center justify-between gap-3 font-code text-[11px] text-[#F1C5C9]/45">
          <p>© {new Date().getFullYear()} UniverSub</p>
          <p>Built with faster-whisper · WASAPI · Tkinter</p>
        </div>
      </footer>
    </div>
  );
}
