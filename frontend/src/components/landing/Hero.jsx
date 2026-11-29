import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import { HERO_LIVE_SUBTITLES, HERO_STATS } from '../../data/content';
import { SITE_CONFIG } from '../../config/site';

export function Hero() {
  const [cursorPos, setCursorPos] = useState({ x: 30, y: 30 });
  const [sampleIdx, setSampleIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const stageRef = useRef(null);

  const currentSample = HERO_LIVE_SUBTITLES[sampleIdx];

  // Typewriter effect cycling HI -> TA -> BN -> TE
  useEffect(() => {
    setTypedLen(0);
    const fullLen = currentSample.englishText.length;

    const typeTimer = setInterval(() => {
      setTypedLen((prev) => {
        if (prev < fullLen) return prev + 1;
        return prev;
      });
    }, 45);

    const switchTimer = setTimeout(() => {
      setSampleIdx((i) => (i + 1) % HERO_LIVE_SUBTITLES.length);
    }, 4200);

    return () => {
      clearInterval(typeTimer);
      clearTimeout(switchTimer);
    };
  }, [sampleIdx, currentSample.englishText.length]);

  // 3D stage tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 170,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 170,
    damping: 22,
  });

  const handleStageMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleSectionMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursorPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <section
      onMouseMove={handleSectionMove}
      className="relative min-h-screen pt-28 pb-16 sm:pt-32 sm:pb-24 px-5 sm:px-8 overflow-hidden bg-gradient-to-br from-[#340D19] via-[#220911] to-[#17060B]"
    >
      {/* Interactive Burgundy/Chartreuse Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300"
        style={{
          background: `radial-gradient(680px circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(94, 26, 46, 0.55), transparent 70%)`,
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* Version Pill */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-[#3A111E]/90 border border-[#F1C5C9]/20 px-3.5 py-1.5"
          >
            <span className="w-2 h-2 rounded-full bg-[#C8E61C]" />
            <span className="font-code text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#F1C5C9]">
              {SITE_CONFIG.version.toUpperCase()} · WINDOWS · OFFLINE
            </span>
          </motion.div>

          {/* Masked Line Reveal Headline */}
          <h1 className="font-display font-extrabold text-[3.2rem] sm:text-[4.4rem] lg:text-[4.9rem] leading-[0.94] tracking-[-0.03em] uppercase">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="block text-white"
              >
                EVERY
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="block text-white"
              >
                VOICE
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="block text-white"
              >
                ON YOUR
              </motion.span>
            </span>
            <span className="block overflow-hidden py-1">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="block font-editorial italic font-normal lowercase text-[#C8E61C] text-[3.7rem] sm:text-[5rem] leading-[0.88]"
              >
                screen,
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="block text-[#F1C5C9]"
              >
                SUBTITLED.
              </motion.span>
            </span>
          </h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.42 }}
            className="text-sm sm:text-base text-[#F1C5C9]/80 leading-relaxed max-w-md"
          >
            UniverSub listens to whatever your speakers play — YouTube,
            lectures, calls, films — and floats live English subtitles over it.
            Ten Indian languages. Fully offline, on a plain CPU.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.52 }}
            className="flex flex-wrap items-center gap-4 pt-1"
          >
            <a
              href={SITE_CONFIG.downloadUrl}
              className="inline-flex items-center gap-3 rounded-full bg-[#C8E61C] hover:bg-[#d5f22e] text-[#1D080F] font-bold text-sm pl-6 pr-2.5 py-2.5 shadow-lg shadow-[#C8E61C]/15 transition-all group"
            >
              <span>Download for Windows</span>
              <span className="w-8 h-8 rounded-full bg-[#1D080F] text-[#C8E61C] flex items-center justify-center transition-transform group-hover:translate-y-0.5">
                <Download className="w-4 h-4" />
              </span>
            </a>

            <a
              href="#pipeline"
              className="inline-flex items-center gap-2 rounded-full border border-[#F1C5C9]/25 hover:border-[#F1C5C9]/55 text-[#F1C5C9] text-sm font-medium px-5 py-3 transition-colors"
            >
              <span>How it works</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Bottom 3 Stats */}
          <div className="pt-4 border-t border-[#F1C5C9]/10 grid grid-cols-3 gap-4 max-w-md">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  {stat.value}
                </p>
                <p className="text-[11px] sm:text-xs text-[#F1C5C9]/65 mt-0.5">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: 3D Tilt Stage + Draggable Live Subtitle Overlay */}
        <div
          ref={stageRef}
          onMouseMove={handleStageMove}
          onMouseLeave={handleStageLeave}
          style={{ perspective: 1100 }}
          className="lg:col-span-6 flex flex-col items-center"
        >
          <motion.div
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="relative w-full max-w-[520px] rounded-3xl bg-[#16070C] border border-[#F1C5C9]/15 p-4 sm:p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
          >
            {/* Floating Left Pill: WASAPI loopback -> 16 kHz */}
            <div
              style={{ transform: 'translateZ(25px)' }}
              className="hidden sm:inline-flex items-center rounded-full bg-[#2E0E18] border border-[#C8E61C]/35 px-3.5 py-1.5 font-code text-[11px] text-[#C8E61C] shadow-lg mb-3"
            >
              WASAPI loopback → 16 kHz
            </div>

            {/* Mock Video Screen Backdrop */}
            <div className="relative rounded-2xl overflow-hidden h-[290px] sm:h-[320px] bg-[#12060A] border border-white/10">
              <img
                src="https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Lecture and stage audio backdrop"
                className="w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12060A] via-[#12060A]/40 to-transparent" />

              {/* Floating Right Blush Badge: int8 · CPU only */}
              <div className="absolute top-4 right-4 rounded-full bg-[#F1C5C9] text-[#1D080F] font-code font-bold text-[10px] sm:text-[11px] px-3.5 py-1 shadow-md">
                int8 · CPU only
              </div>

              {/* Draggable UniverSub Overlay Window */}
              <motion.div
                drag
                dragConstraints={stageRef}
                dragElastic={0.12}
                whileDrag={{ scale: 1.02, cursor: 'grabbing' }}
                className="absolute left-3 right-3 bottom-4 rounded-2xl bg-[#19080E]/92 backdrop-blur-md border border-[#F1C5C9]/20 p-4 shadow-2xl cursor-grab"
              >
                {/* Overlay top bar */}
                <div className="flex items-center justify-between text-[11px] text-[#F1C5C9]/65 mb-2.5">
                  <div className="flex items-center gap-2 font-code">
                    <span className="flex items-end gap-0.5 h-3">
                      <span className="w-0.5 h-2 bg-[#C8E61C]" />
                      <span className="w-0.5 h-3 bg-[#C8E61C]" />
                      <span className="w-0.5 h-1.5 bg-[#C8E61C]" />
                      <span className="w-0.5 h-2.5 bg-[#C8E61C]" />
                    </span>
                    <span>UniverSub · overlay</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#F1C5C9]/25" />
                    <span className="w-2 h-2 rounded-full bg-[#F1C5C9]/25" />
                    <span className="w-2 h-2 rounded-full bg-[#C8E61C]" />
                  </div>
                </div>

                {/* Language pill + source */}
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="rounded-full bg-[#C8E61C] text-[#1D080F] font-code font-bold text-[10px] px-2.5 py-0.5">
                    {currentSample.code}
                  </span>
                  <span className="font-code text-[11px] text-[#F1C5C9]/65">
                    {currentSample.source}
                  </span>
                </div>

                {/* Native script line */}
                <p className="text-xs sm:text-sm text-[#F1C5C9]/75 mb-1">
                  {currentSample.nativeText}
                </p>

                {/* Live typed English translation */}
                <p className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                  {currentSample.englishText.slice(0, typedLen)}
                  <span className="inline-block w-[2px] h-4 bg-[#C8E61C] ml-0.5 align-middle animate-pulse" />
                </p>
              </motion.div>
            </div>

            {/* Player progress bar */}
            <div className="mt-3.5 flex items-center justify-between gap-3 text-[11px] font-code text-[#F1C5C9]/65 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C8E61C]" />
                <span>LIVE · system audio</span>
              </div>
              <div className="flex-1 max-w-[140px] h-1 rounded-full bg-white/10 overflow-hidden">
                <div className="w-1/2 h-full bg-[#F1C5C9]/60 rounded-full" />
              </div>
              <span>{currentSample.time}</span>
            </div>
          </motion.div>

          <p className="mt-3 font-code text-[11px] text-[#F1C5C9]/50">
            ↖ drag the overlay — just like the real one
          </p>
        </div>
      </div>
    </section>
  );
}
