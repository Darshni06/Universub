import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { Toaster } from 'sonner';
import { Navbar } from './components/landing/Navbar';
import { Hero } from './components/landing/Hero';
import { LanguageMarquee } from './components/landing/LanguageMarquee';
import { ProblemQuestions } from './components/landing/ProblemQuestions';
import { PipelineSection } from './components/landing/PipelineSection';
import { ModelSwitcher } from './components/landing/ModelSwitcher';
import { FeaturesBento } from './components/landing/FeaturesBento';
import { TestingChallenges } from './components/landing/TestingChallenges';
import { RoadmapSection } from './components/landing/RoadmapSection';
import { DownloadFooter } from './components/landing/DownloadFooter';

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#1D080F] text-white">
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#270B14',
            color: '#F1C5C9',
            border: '1px solid rgba(241, 197, 201, 0.2)',
          },
        }}
      />

      <Navbar />

      <main>
        <Hero />
        <LanguageMarquee />
        <ProblemQuestions />
        <PipelineSection />
        <ModelSwitcher />
        <FeaturesBento />
        <TestingChallenges />
        <RoadmapSection />
      </main>

      <DownloadFooter />
    </div>
  );
}
