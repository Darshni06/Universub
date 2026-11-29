import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { FUTURE_SCOPE_ITEMS, LIMITATIONS_TODAY } from '../../data/content';

export function RoadmapSection() {
  const [checkedMap, setCheckedMap] = useState(() =>
    Object.fromEntries(
      FUTURE_SCOPE_ITEMS.map((item) => [item.id, item.defaultChecked])
    )
  );

  const toggleItem = (id) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="roadmap"
      className="py-24 sm:py-32 px-5 sm:px-8 bg-[#1D080F] text-white border-t border-[#F1C5C9]/10"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div>
          <p className="font-code text-[11px] font-bold tracking-[0.2em] uppercase text-[#C8E61C] mb-3">
            HONEST ENGINEERING
          </p>
          <h2 className="font-display font-extrabold text-4xl sm:text-6xl leading-[0.98] tracking-tight uppercase">
            WHERE IT STOPS.
            <span className="block text-[#F1C5C9]">WHERE IT&apos;S GOING.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Limitations Today */}
          <div className="lg:col-span-5 rounded-3xl bg-[#270B14] border border-[#F1C5C9]/12 p-7 sm:p-9">
            <div className="flex items-center gap-2.5 text-[#F1C5C9] mb-6">
              <AlertTriangle className="w-4 h-4 text-[#C8E61C]" />
              <h3 className="font-display font-extrabold text-lg uppercase tracking-wide">
                LIMITATIONS TODAY
              </h3>
            </div>

            <ul className="space-y-4">
              {LIMITATIONS_TODAY.map((lim) => (
                <li
                  key={lim}
                  className="flex items-start gap-3 text-sm text-[#F1C5C9]/80 leading-relaxed"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8E61C] mt-2 shrink-0" />
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Future Scope Interactive Checklist */}
          <div className="lg:col-span-7 rounded-3xl bg-[#5E1A2E] border border-[#F1C5C9]/15 p-7 sm:p-9">
            <h3 className="font-display font-extrabold text-lg uppercase tracking-wide text-white mb-6">
              FUTURE SCOPE
            </h3>

            <div className="space-y-3">
              {FUTURE_SCOPE_ITEMS.map((item) => {
                const isChecked = !!checkedMap[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={`w-full text-left rounded-2xl px-4 py-3.5 border flex items-center gap-3.5 transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-[#360E1A] border-[#C8E61C] text-white'
                        : 'bg-[#451322] border-[#F1C5C9]/12 text-[#F1C5C9]/85 hover:border-[#F1C5C9]/30'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                        isChecked
                          ? 'bg-[#C8E61C] border-[#C8E61C]'
                          : 'border-[#F1C5C9]/35'
                      }`}
                    >
                      {isChecked && (
                        <span className="w-2 h-2 rounded-full bg-[#1D080F]" />
                      )}
                    </span>
                    <span className="text-xs sm:text-sm font-medium">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
