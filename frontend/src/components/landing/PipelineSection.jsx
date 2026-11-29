import React from 'react';
import { motion } from 'framer-motion';
import { PIPELINE_STAGES } from '../../data/content';

export function PipelineSection() {
  return (
    <section
      id="pipeline"
      className="py-24 sm:py-32 px-5 sm:px-8 bg-[#5E1A2E] text-white"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
          <div className="lg:col-span-6">
            <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
              SYSTEM ARCHITECTURE
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[0.98] tracking-tight uppercase">
              <span className="block text-white">SOUND IN.</span>
              <span className="block text-white">TWO QUEUES.</span>
              <span className="block text-[#C8E61C]">SUBTITLES OUT.</span>
            </h2>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <p className="text-sm sm:text-base text-[#F1C5C9]/85 leading-relaxed max-w-md">
              A producer–consumer design with{' '}
              <code className="font-code text-[#C8E61C]">audio_queue</code> and{' '}
              <code className="font-code text-[#C8E61C]">subtitle_queue</code>{' '}
              keeps capture, recognition and display on separate threads — so
              the overlay never freezes.
            </p>
          </div>
        </div>

        {/* 4-Stage Vertical Timeline with Scroll Line & Code Snippets */}
        <div className="relative pl-6 sm:pl-10 border-l-2 border-[#C8E61C]/35 space-y-12">
          {PIPELINE_STAGES.map((stage, idx) => (
            <motion.div
              key={stage.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="relative"
            >
              {/* Number Circle Node on Timeline */}
              <div className="absolute -left-[41px] sm:-left-[57px] top-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#C8E61C] text-[#1D080F] font-code font-bold text-xs flex items-center justify-center shadow-md">
                {stage.num}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <p className="font-code text-[10px] font-bold tracking-[0.2em] uppercase text-[#F1C5C9]/70">
                    {stage.thread}
                  </p>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-white">
                    {stage.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#F1C5C9]/85 leading-relaxed max-w-xl">
                    {stage.desc}
                  </p>

                  {/* Tech Pills */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {stage.pills.map((pill) => (
                      <span
                        key={pill}
                        className="rounded-full bg-[#360E1A] border border-[#F1C5C9]/15 px-3 py-1 font-code text-[11px] text-[#F1C5C9]"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>

                  {/* Queue Connector Badge */}
                  {stage.queueAfter && (
                    <div className="pt-4">
                      <span className="inline-flex items-center rounded-full bg-[#360E1A] border border-[#C8E61C]/45 px-3.5 py-1 font-code text-[11px] text-[#C8E61C]">
                        {stage.queueAfter}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Code Card */}
                {stage.code && (
                  <div className="lg:col-span-5">
                    <div className="rounded-2xl bg-[#2B0A14] border border-[#F1C5C9]/15 overflow-hidden shadow-xl">
                      <div className="px-4 py-2.5 border-b border-[#F1C5C9]/10 flex items-center justify-between font-code text-[10px] text-[#F1C5C9]/60">
                        <span>{stage.codeFile.split('·')[0]}</span>
                        <span className="text-[#C8E61C]">.PY</span>
                      </div>
                      <pre className="p-4 sm:p-5 font-code text-xs text-[#F1C5C9] overflow-x-auto leading-relaxed">
                        <code>{stage.code}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
