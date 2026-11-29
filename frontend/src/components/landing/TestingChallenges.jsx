import React from 'react';
import { Check, X } from 'lucide-react';
import {
  BENCHMARK_METRICS,
  CHALLENGES_SOLVED,
  TEST_CASES,
  WHY_FASTER_WHISPER,
} from '../../data/content';

export function TestingChallenges() {
  return (
    <section
      id="results"
      className="py-24 sm:py-32 px-5 sm:px-8 bg-[#1D080F] text-white border-t border-[#F1C5C9]/10"
    >
      <div className="max-w-6xl mx-auto space-y-24">
        {/* TESTING & RESULTS */}
        <div className="space-y-8">
          <div>
            <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
              TESTING &amp; RESULTS
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[0.98] tracking-tight uppercase">
              TESTED ON
              <span className="block font-editorial italic font-normal lowercase text-[#F1C5C9] text-5xl sm:text-6xl mt-1">
                real noise.
              </span>
            </h2>
          </div>

          {/* 3 Big Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {BENCHMARK_METRICS.map((m) => (
              <div
                key={m.label}
                className="rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7"
              >
                <p className="font-display font-extrabold text-4xl sm:text-5xl text-[#C8E61C]">
                  {m.value}
                </p>
                <p className="text-xs sm:text-sm text-[#F1C5C9]/75 mt-2">
                  {m.label}
                </p>
              </div>
            ))}
          </div>

          {/* Test Cases Table */}
          <div className="rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 divide-y divide-[#F1C5C9]/10 overflow-hidden">
            {TEST_CASES.map((tc) => (
              <div
                key={tc.scenario}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm hover:bg-[#5E1A2E]/35 transition-colors"
              >
                <span className="font-display font-bold uppercase tracking-wide text-white sm:w-1/3">
                  {tc.scenario}
                </span>
                <span className="font-code text-xs text-[#F1C5C9]/60 sm:w-1/4">
                  {tc.model}
                </span>
                <span className="text-[#F1C5C9]/85 sm:w-1/4">{tc.outcome}</span>
                <span className="font-code text-xs font-bold text-[#C8E61C] sm:text-right">
                  {tc.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CHALLENGES & SOLUTIONS + WHY FASTER-WHISPER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
                CHALLENGES &amp; SOLUTIONS
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[0.98] tracking-tight uppercase">
                EVERY BUG
                <span className="block">BECAME A</span>
                <span className="block text-[#C8E61C]">FEATURE.</span>
              </h2>
            </div>

            <div className="space-y-3 pt-2">
              <p className="font-code text-[10px] font-bold tracking-[0.2em] uppercase text-[#F1C5C9]/55">
                WHY FASTER-WHISPER
              </p>

              {WHY_FASTER_WHISPER.map((alt) => (
                <div
                  key={alt.name}
                  className={`rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs sm:text-sm border ${
                    alt.chosen
                      ? 'bg-[#C8E61C] text-[#1D080F] border-[#C8E61C] font-semibold'
                      : 'bg-[#270B14] text-[#F1C5C9]/80 border-[#F1C5C9]/12'
                  }`}
                >
                  {alt.chosen ? (
                    <Check className="w-4 h-4 shrink-0 text-[#1D080F]" />
                  ) : (
                    <X className="w-4 h-4 shrink-0 text-[#F1C5C9]/45" />
                  )}
                  <div>
                    <span className="font-bold">{alt.name}</span>
                    <span> — {alt.reason}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#F1C5C9]/10">
            {CHALLENGES_SOLVED.map((item) => (
              <div
                key={item.problem}
                className="py-5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <p className="text-sm sm:text-base text-[#F1C5C9]/85">
                  {item.problem}
                </p>
                <span className="font-code text-[11px] font-bold text-[#C8E61C] uppercase tracking-wider shrink-0">
                  → {item.fix}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
