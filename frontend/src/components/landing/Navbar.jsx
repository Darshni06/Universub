import React, { useEffect, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../../data/content';
import { SITE_CONFIG } from '../../config/site';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <nav
        className={`max-w-6xl mx-auto rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between transition-all duration-300 pointer-events-auto ${
          scrolled
            ? 'bg-[#2B0C16]/90 backdrop-blur-md shadow-[0_12px_35px_rgba(0,0,0,0.45)] border border-[#F1C5C9]/15'
            : 'bg-[#2B0C16]/75 backdrop-blur-sm border border-[#F1C5C9]/10'
        }`}
      >
        <a href="#" className="flex items-center gap-2.5 group">
          <BrandLogo className="w-8 h-8 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-display font-extrabold text-sm sm:text-base tracking-wide uppercase">
            <span className="text-white">UNIVER</span>
            <span className="text-[#C8E61C]">SUB</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs sm:text-sm font-medium text-[#F1C5C9]/75 hover:text-[#C8E61C] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#download"
            className="inline-flex items-center gap-2 rounded-full bg-[#C8E61C] hover:bg-[#d4f12b] text-[#1D080F] font-bold text-xs sm:text-sm px-4 sm:px-5 py-2 shadow-sm transition-transform active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </a>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden w-9 h-9 rounded-full border border-[#F1C5C9]/20 flex items-center justify-center text-[#F1C5C9]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden max-w-6xl mx-auto mt-2 rounded-3xl bg-[#2B0C16]/95 backdrop-blur-md border border-[#F1C5C9]/15 p-5 pointer-events-auto shadow-2xl">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#F1C5C9] hover:text-[#C8E61C] py-1.5"
              >
                {link.label}
              </a>
            ))}
            <a
              href={SITE_CONFIG.downloadUrl}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#C8E61C] text-[#1D080F] font-bold text-sm py-3"
            >
              <Download className="w-4 h-4" />
              <span>Download {SITE_CONFIG.zipFilename}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
