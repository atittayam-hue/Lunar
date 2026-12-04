import React from "react";
import { PlacedTableItem, getOfferingById } from "../data/offerings";
import { Language, UI_TEXT, getLocalizedOffering } from "../i18n/translations";
import { OfferingSprite } from "./AltarSprites";

interface BanquetSnapshotProps {
  language: Language;
  placedItems: PlacedTableItem[];
  householdSize: number;
  portionMultiplier: number;
}

export const BanquetSnapshot: React.FC<BanquetSnapshotProps> = ({
  language,
  placedItems,
  householdSize,
  portionMultiplier,
}) => {
  const t = UI_TEXT[language];
  const householdFactor = householdSize / 4;

  return (
    <div className="rounded-2xl border-2 border-[#D97706]/70 bg-[#FCEBD5] overflow-hidden shadow-xl">
      <div className="px-4 py-2.5 bg-[#991B1B] border-b border-amber-400/50 flex items-center justify-between gap-2">
        <h3 className="font-display text-sm sm:text-base font-bold text-amber-50">
          {t.snapshotTitle}
        </h3>
        <span className="text-xs font-mono-num text-amber-200">
          {placedItems.length} {t.snapshotItemsUnit} · {householdSize} {t.personUnit} (
          {Math.round(portionMultiplier * 100)}%)
        </span>
      </div>

      {/* Compact Visual Shrine + Red Tablecloth Snapshot */}
      <div className="relative h-64 sm:h-72 w-full flex flex-col justify-end overflow-hidden bg-gradient-to-b from-[#FDF2E3] to-[#F5D3B3]">
        {/* Simple Shrine Wall */}
        <svg
          viewBox="0 0 800 320"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <rect x="295" y="14" width="210" height="120" rx="4" fill="#B91C1C" stroke="#D97706" strokeWidth="4" />
          <text x="400" y="98" textAnchor="middle" fill="#FCD34D" fontSize="64" fontWeight="bold" fontFamily="serif">
            福
          </text>
          <rect x="235" y="24" width="46" height="104" rx="3" fill="#B91C1C" stroke="#D97706" strokeWidth="2.5" />
          <rect x="519" y="24" width="46" height="104" rx="3" fill="#B91C1C" stroke="#D97706" strokeWidth="2.5" />
          <rect x="80" y="128" width="640" height="28" rx="3" fill="#7C3F23" />
        </svg>

        {/* Red Tablecloth */}
        <div className="relative z-10 mx-3 sm:mx-5 mb-3">
          <div className="relative h-44 sm:h-48 rounded-t-2xl rounded-b-xl bg-gradient-to-b from-[#E03131] via-[#C92222] to-[#A61B1B] border-2 border-[#F59E0B] shadow-xl">
            <div className="absolute inset-1.5 rounded-xl border border-amber-300/50 pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-7 bg-[#991B1B] border-t border-amber-300/60 rounded-b-xl flex items-center justify-center pointer-events-none">
              <span className="text-xs font-serif font-bold text-amber-300">壽</span>
            </div>

            {placedItems.map((item) => {
              const rawOpt = getOfferingById(item.optionId);
              if (!rawOpt) return null;
              const opt = getLocalizedOffering(rawOpt, language);

              const itemCarbon = opt.scalesWithPortion
                ? Number((opt.carbonKg * householdFactor * portionMultiplier).toFixed(2))
                : opt.carbonKg;

              return (
                <div
                  key={item.uid}
                  style={{
                    left: `${item.xPercent}%`,
                    top: `${item.yPercent}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                >
                  <OfferingSprite optionId={opt.id} className="w-14 h-12 sm:w-16 sm:h-14" />
                  <span
                    className={`-mt-1 px-1.5 py-0.5 rounded text-[9px] font-mono-num font-bold shadow whitespace-nowrap ${
                      itemCarbon <= 0.6
                        ? "bg-emerald-950/95 text-emerald-200 border border-emerald-400/50"
                        : itemCarbon <= 2.0
                          ? "bg-amber-950/95 text-amber-200 border border-amber-400/50"
                          : "bg-red-950/95 text-red-200 border border-red-400/60"
                    }`}
                  >
                    {opt.shortLabel} · {itemCarbon > 0 ? `+${itemCarbon}` : itemCarbon}kg
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
