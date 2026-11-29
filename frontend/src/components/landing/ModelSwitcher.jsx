import React, { useState } from 'react';
import { WHISPER_MODELS } from '../../data/content';

export function ModelSwitcher() {
  const [selectedId, setSelectedId] = useState('small');
  const active = WHISPER_MODELS[selectedId];

  return (
    <section
      id="models"
      className="py-24 sm:py-32 px-5 sm:px-8 bg-[#F1C5C9] text-[#1D080F]"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Heading + Model Tabs */}
        <div className="lg:col-span-5 space-y-6">
          <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#5E1A2E]">
            SPEED VS. ACCURACY
          </p>

          <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[0.98] tracking-tight uppercase">
            PICK YOUR
            <span className="block font-editorial italic font-normal lowercase text-[#5E1A2E] text-5xl sm:text-6xl mt-1">
              whisper.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#1D080F]/80 leading-relaxed max-w-sm">
            Three faster-whisper models, all running int8 on CPU. Numbers
            measured on a 4-second chunk, Hindi → English.
          </p>

          {/* Pill Tab Switcher */}
          <div className="inline-flex items-center p-1.5 rounded-full bg-[#E3B2B7] border border-[#1D080F]/10">
            {Object.values(WHISPER_MODELS).map((model) => {
              const isSelected = model.id === selectedId;
              return (
                <button
                  key={model.id}
                  onClick={() => setSelectedId(model.id)}
                  className={`px-5 sm:px-6 py-2.5 rounded-full font-display font-bold text-xs tracking-wider uppercase transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#5E1A2E] text-[#C8E61C] shadow-md'
                      : 'text-[#1D080F]/75 hover:text-[#1D080F]'
                  }`}
                >
                  {model.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Dynamic Benchmark Card */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-[#F6D3D6] border border-[#1D080F]/10 p-7 sm:p-10 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-[#C8E61C] text-[#1D080F] font-code font-bold text-[11px] px-3 py-1 mb-3">
                  {active.badge}
                </span>
                <h3 className="font-display font-extrabold text-5xl sm:text-6xl uppercase tracking-tight text-[#1D080F]">
                  {active.label}
                </h3>
              </div>

              <div className="text-right">
                <p className="font-code text-[10px] font-bold tracking-[0.18em] uppercase text-[#1D080F]/55">
                  DOWNLOAD SIZE
                </p>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#5E1A2E] mt-1">
                  {active.size}
                </p>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="mt-8 space-y-6">
              <div>
                <div className="flex items-center justify-between font-code text-xs mb-2">
                  <span className="text-[#1D080F]/70 uppercase">
                    CPU LATENCY / 4 S CHUNK
                  </span>
                  <span className="font-bold text-base text-[#1D080F]">
                    {active.latency}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#1D080F]/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#5E1A2E] transition-all duration-500"
                    style={{ width: `${active.latencyPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between font-code text-xs mb-2">
                  <span className="text-[#1D080F]/70 uppercase">
                    ACCURACY (100 - WER)
                  </span>
                  <span className="font-bold text-base text-[#1D080F]">
                    {active.accuracy}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#1D080F]/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#5E1A2E] transition-all duration-500"
                    style={{ width: `${active.accuracyPct}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-7 pt-5 border-t border-[#1D080F]/10 font-code text-xs text-[#1D080F]/65">
              {active.werNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
