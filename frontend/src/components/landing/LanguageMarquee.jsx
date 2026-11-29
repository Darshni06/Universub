import React from 'react';
import { LANGUAGE_SCRIPTS } from '../../data/content';

export function LanguageMarquee() {
  const repeated = [...LANGUAGE_SCRIPTS, ...LANGUAGE_SCRIPTS];

  return (
    <section
      id="languages"
      className="py-20 sm:py-24 bg-[#1D080F] border-t border-[#F1C5C9]/10 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
            SPEAKS YOUR LANGUAGE
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.02] tracking-tight uppercase">
            <span className="block text-white">TEN LANGUAGES IN.</span>
            <span className="block text-[#C8E61C]">ENGLISH OUT.</span>
          </h2>
        </div>

        <p className="text-sm sm:text-base text-[#F1C5C9]/75 max-w-md leading-relaxed">
          Whisper&apos;s{' '}
          <code className="font-code text-[#C8E61C]">
            task=&quot;translate&quot;
          </code>{' '}
          turns any of these into English subtitles — no internet, no per-app
          setup.
        </p>
      </div>

      {/* Infinite Scrolling Marquee of 10 Indian Language Scripts */}
      <div className="marquee-wrapper py-6 border-y border-[#F1C5C9]/10 bg-[#230A12] select-none">
        <div className="marquee-track flex w-max animate-marquee-slow items-center gap-10 sm:gap-14">
          {repeated.map((lang, idx) => (
            <div
              key={`${lang.label}-${idx}`}
              className="flex items-center gap-10 sm:gap-14"
            >
              <div className="flex flex-col">
                <span className="text-4xl sm:text-6xl font-medium text-white tracking-tight">
                  {lang.native}
                </span>
                <span className="font-code text-[10px] tracking-[0.22em] uppercase text-[#F1C5C9]/55 mt-1.5">
                  {lang.label}
                </span>
              </div>
              <span className="text-[#C8E61C] text-2xl font-bold">*</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
