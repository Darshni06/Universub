import React from 'react';
import {
  AudioLines,
  WifiOff,
  Repeat,
  Waves,
  Move,
  MousePointerClick,
} from 'lucide-react';

const WAVEFORM_BARS = [
  18, 30, 42, 26, 55, 70, 38, 86, 52, 32, 64, 96, 48, 36, 74, 58, 28, 82, 44,
  24, 56, 68, 40, 26, 48, 34,
];

export function FeaturesBento() {
  return (
    <section className="py-24 sm:py-32 px-5 sm:px-8 bg-[#1D080F] text-white">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-10">
          <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
            ENGINEERED FOR WINDOWS
          </p>
          <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[0.98] tracking-tight uppercase">
            SMALL APP.
            <span className="block">
              SERIOUS <span className="text-[#C8E61C]">FILTERS.</span>
            </span>
          </h2>
        </div>

        {/* Top 12-Col Bento Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 7 Cols: Hears What Your Speakers Hear */}
          <div className="lg:col-span-7 rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 sm:p-9 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#5E1A2E] text-[#C8E61C] flex items-center justify-center">
              <AudioLines className="w-5 h-5" />
            </div>

            {/* Subtle Waveform Visual */}
            <div className="my-8 h-24 flex items-center gap-1.5">
              {WAVEFORM_BARS.map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-full ${
                    i % 3 === 0
                      ? 'bg-[#C8E61C]/55'
                      : 'bg-[#F1C5C9]/20'
                  }`}
                />
              ))}
            </div>

            <div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-white">
                HEARS WHAT
                <span className="block">YOUR SPEAKERS HEAR</span>
              </h3>
              <p className="text-sm text-[#F1C5C9]/75 mt-3 leading-relaxed max-w-lg">
                WASAPI loopback captures the system mix directly — browser,
                media player, meeting app. No virtual cable, no microphone, no
                per-app setup.
              </p>
              <p className="mt-4 font-code text-[11px] text-[#C8E61C]">
                pyaudiowpatch · default output · fallback scan of all loopback
                devices
              </p>
            </div>
          </div>

          {/* Right 5 Cols Stacked: Fully Offline + Chartreuse Hallucination Guard */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex-1 rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 flex flex-col justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#5E1A2E] text-[#F1C5C9] flex items-center justify-center">
                <WifiOff className="w-5 h-5" />
              </div>

              <div className="mt-8">
                <h3 className="font-display font-extrabold text-xl uppercase text-white">
                  FULLY OFFLINE
                </h3>
                <p className="text-xs sm:text-sm text-[#F1C5C9]/75 mt-2 leading-relaxed">
                  Speech never leaves your PC. No API keys, no accounts, no
                  cloud — privacy by design.
                </p>
              </div>
            </div>

            <div className="flex-1 rounded-3xl bg-[#C8E61C] text-[#1D080F] p-7 flex flex-col justify-between shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-[#1D080F] text-[#C8E61C] flex items-center justify-center">
                <Repeat className="w-5 h-5" />
              </div>

              <div className="mt-8">
                <h3 className="font-display font-extrabold text-xl uppercase">
                  HALLUCINATION GUARD
                </h3>
                <p className="text-xs sm:text-sm text-[#1D080F]/80 mt-2 leading-relaxed">
                  Whisper loves to loop &ldquo;Thank you&rdquo;. Any line where
                  one word repeats more than 4 times is dropped.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#5E1A2E] text-[#C8E61C] flex items-center justify-center">
              <Waves className="w-5 h-5" />
            </div>
            <div className="mt-8">
              <h3 className="font-display font-extrabold text-lg uppercase text-white">
                SILENCE &amp; MUSIC FILTER
              </h3>
              <p className="text-xs sm:text-sm text-[#F1C5C9]/75 mt-2 leading-relaxed">
                Chunks with mean &lt; 0.005 are skipped; FFT std/mean &gt; 12
                flags music and noise before Whisper ever sees it.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#5E1A2E] text-[#C8E61C] flex items-center justify-center">
              <Move className="w-5 h-5" />
            </div>
            <div className="mt-8">
              <h3 className="font-display font-extrabold text-lg uppercase text-white">
                FLOATING OVERLAY
              </h3>
              <p className="text-xs sm:text-sm text-[#F1C5C9]/75 mt-2 leading-relaxed">
                Always-on-top Tkinter window at alpha 0.92. Drag it anywhere —
                over a video, a lecture, a call.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#5E1A2E] text-[#C8E61C] flex items-center justify-center">
              <MousePointerClick className="w-5 h-5" />
            </div>
            <div className="mt-8">
              <h3 className="font-display font-extrabold text-lg uppercase text-white">
                ONE-CLICK LAUNCH
              </h3>
              <p className="text-xs sm:text-sm text-[#F1C5C9]/75 mt-2 leading-relaxed">
                A .bat installer sets everything up. Pick a language, pick a
                quality, press start.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
