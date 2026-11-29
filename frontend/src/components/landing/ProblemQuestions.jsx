import React from 'react';
import { PROBLEM_POINTS, RESEARCH_QUESTIONS } from '../../data/content';

export function ProblemQuestions() {
  return (
    <section className="py-20 sm:py-28 px-5 sm:px-8 bg-[#1D080F] text-white border-t border-[#F1C5C9]/10">
      <div className="max-w-6xl mx-auto space-y-20">
        {/* THE GAP */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
              THE GAP
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.02] tracking-tight uppercase">
              HALF THE
              <span className="block">INTERNET</span>
              <span className="block">SPEAKS A</span>
              <span className="block">LANGUAGE</span>
              <span className="block font-editorial italic font-normal lowercase text-[#F1C5C9] text-4xl sm:text-5xl mt-1">
                your captions don&apos;t.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#F1C5C9]/10">
            {PROBLEM_POINTS.map((item) => (
              <div
                key={item.num}
                className="py-6 first:pt-0 flex items-start gap-5"
              >
                <span className="font-code text-xs font-bold text-[#C8E61C] mt-1">
                  {item.num}
                </span>
                <p className="text-base sm:text-lg text-[#F1C5C9]/85 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* THREE RESEARCH QUESTIONS — THREE ANSWERS */}
        <div>
          <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#F1C5C9]/60 mb-6">
            THREE RESEARCH QUESTIONS — THREE ANSWERS
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {RESEARCH_QUESTIONS.map((rq) => (
              <div
                key={rq.id}
                className="rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 flex flex-col justify-between"
              >
                <div>
                  <span className="font-display font-extrabold text-4xl sm:text-5xl text-[#5E1A2E]">
                    {rq.id}
                  </span>
                  <h3 className="mt-4 font-display font-bold text-lg sm:text-xl text-white leading-snug">
                    {rq.question}
                  </h3>
                </div>

                <p className="mt-4 text-xs sm:text-sm text-[#F1C5C9]/75 leading-relaxed">
                  {rq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
