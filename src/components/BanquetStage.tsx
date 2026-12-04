import React from "react";
import { PlacedTableItem, getOfferingById } from "../data/offerings";
import { Language, UI_TEXT, getLocalizedOffering } from "../i18n/translations";
import { OfferingSprite } from "./AltarSprites";
import { X, Leaf, Flame, Sparkles, Hand } from "lucide-react";

interface BanquetStageProps {
  language: Language;
  placedItems: PlacedTableItem[];
  tableSurfaceRef: React.RefObject<HTMLDivElement | null>;
  isDraggingFromTray: boolean;
  isOverTable: boolean;
  dropPreviewPos: { xPercent: number; yPercent: number } | null;
  draggingPlacedUid: string | null;
  onStartMovePlacedItem: (uid: string, clientX: number, clientY: number) => void;
  onRemovePlacedItem: (uid: string) => void;
  onSelectPlacedItem: (optionId: string) => void;
  selectedInspectId: string | null;
  pm25Grams: number;
  householdSize: number;
  portionMultiplier: number;
}

export const BanquetStage: React.FC<BanquetStageProps> = ({
  language,
  placedItems,
  tableSurfaceRef,
  isDraggingFromTray,
  isOverTable,
  dropPreviewPos,
  draggingPlacedUid,
  onStartMovePlacedItem,
  onRemovePlacedItem,
  onSelectPlacedItem,
  selectedInspectId,
  pm25Grams,
  householdSize,
  portionMultiplier,
}) => {
  const t = UI_TEXT[language];
  const hasHighSmoke = pm25Grams > 3.0;
  const isZeroSmoke = pm25Grams === 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-[#D97706]/70 bg-[#FCEBD5] shadow-2xl select-none">
      {/* Illustrated Chinese Shrine Room Backdrop */}
      <div className="relative w-full h-[390px] sm:h-[440px] flex flex-col justify-end overflow-hidden">
        {/* Sunlit Shrine Room SVG Scene */}
        <svg
          viewBox="0 0 900 500"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDF2E3" />
              <stop offset="100%" stopColor="#F5D3B3" />
            </linearGradient>
            <linearGradient id="woodGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9C5632" />
              <stop offset="100%" stopColor="#6E351A" />
            </linearGradient>
          </defs>

          {/* Warm Cream Wall */}
          <rect width="900" height="500" fill="url(#wallGrad)" />

          {/* Left & Right Wooden Lattice Windows */}
          <g opacity="0.55" stroke="#B6764E" strokeWidth="4" fill="#FFF7EB">
            <rect x="20" y="30" width="130" height="230" rx="4" />
            <line x1="63" y1="30" x2="63" y2="260" />
            <line x1="106" y1="30" x2="106" y2="260" />
            <line x1="20" y1="90" x2="150" y2="90" />
            <line x1="20" y1="150" x2="150" y2="150" />
            <line x1="20" y1="210" x2="150" y2="210" />

            <rect x="750" y="30" width="130" height="230" rx="4" />
            <line x1="793" y1="30" x2="793" y2="260" />
            <line x1="836" y1="30" x2="836" y2="260" />
            <line x1="750" y1="90" x2="880" y2="90" />
            <line x1="750" y1="150" x2="880" y2="150" />
            <line x1="750" y1="210" x2="880" y2="210" />
          </g>

          {/* Center Red Shrine Panel & Scrolls */}
          <rect x="335" y="25" width="230" height="210" rx="4" fill="#B91C1C" stroke="#D97706" strokeWidth="5" />
          <rect x="347" y="37" width="206" height="186" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <text
            x="450"
            y="160"
            textAnchor="middle"
            fill="#FCD34D"
            fontSize="96"
            fontWeight="bold"
            opacity="0.92"
            fontFamily="serif"
          >
            福
          </text>

          {/* Side Vertical Couplets */}
          <rect x="262" y="42" width="54" height="175" rx="3" fill="#B91C1C" stroke="#D97706" strokeWidth="3" />
          <text x="289" y="84" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">萬</text>
          <text x="289" y="118" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">事</text>
          <text x="289" y="152" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">如</text>
          <text x="289" y="186" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">意</text>

          <rect x="584" y="42" width="54" height="175" rx="3" fill="#B91C1C" stroke="#D97706" strokeWidth="3" />
          <text x="611" y="84" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">財</text>
          <text x="611" y="118" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">源</text>
          <text x="611" y="152" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">廣</text>
          <text x="611" y="186" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily="serif">進</text>

          {/* Back Rosewood Altar Shelf */}
          <rect x="95" y="228" width="710" height="58" rx="4" fill="url(#woodGrad)" stroke="#4A210D" strokeWidth="3" />

          {/* Left & Right Blue-and-White Porcelain Vases with Plum Blossoms */}
          {[165, 735].map((cx, idx) => (
            <g key={idx}>
              {/* Branches */}
              <path
                d={`M${cx} 165 Q${cx - 22} 115 ${cx - 38} 82 M${cx} 165 Q${cx + 24} 118 ${cx + 35} 88 M${cx} 150 L${cx} 72`}
                fill="none"
                stroke="#5C2D1B"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Blossoms */}
              {[
                [cx - 35, 85],
                [cx - 18, 108],
                [cx, 74],
                [cx + 18, 102],
                [cx + 34, 90],
                [cx - 8, 128],
                [cx + 12, 132],
              ].map(([bx, by], bIdx) => (
                <g key={bIdx}>
                  <circle cx={bx} cy={by} r="7" fill="#FB7185" />
                  <circle cx={bx} cy={by} r="2.5" fill="#FDE047" />
                </g>
              ))}
              {/* Vase */}
              <path
                d={`M${cx - 15} 165 L${cx + 15} 165 Q${cx + 28} 195 ${cx + 18} 228 L${cx - 18} 228 Q${cx - 28} 195 ${cx - 15} 165 Z`}
                fill="#FFFFFF"
                stroke="#1D4ED8"
                strokeWidth="2.5"
              />
              <circle cx={cx} cy="198" r="9" fill="none" stroke="#2563EB" strokeWidth="2" />
            </g>
          ))}

          {/* Back Shelf Gold Censer & Candles */}
          <path d="M412 194 L488 194 L478 228 L422 228 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
          <line x1="436" y1="194" x2="432" y2="156" stroke="#92400E" strokeWidth="2.5" />
          <line x1="450" y1="194" x2="450" y2="152" stroke="#92400E" strokeWidth="2.5" />
          <line x1="464" y1="194" x2="468" y2="156" stroke="#92400E" strokeWidth="2.5" />
          {[356, 544].map((cx, i) => (
            <g key={i}>
              <rect x={cx - 8} y="156" width="16" height="52" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
              <rect x={cx - 14} y="208" width="28" height="20" rx="2" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
              <path d={`M${cx} 138 Q${cx + 6} 148 ${cx} 155 Q${cx - 6} 148 ${cx} 138 Z`} fill="#FDE047" />
            </g>
          ))}
        </svg>

        {/* Smoke Haze Overlay if high PM2.5 */}
        {hasHighSmoke && (
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[1px] pointer-events-none transition-opacity duration-300" />
        )}

        {/* Top Atmospheric Status Strip */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
          <div className="rounded-lg bg-[#FFF6E8]/95 border border-[#D97706]/50 px-3 py-1.5 shadow-sm">
            <p className="text-xs font-medium text-[#7C2D12]">
              {t.stageFor}{" "}
              <span className="font-mono-num font-bold text-[#B91C1C]">{householdSize}</span>{" "}
              {t.personUnit}
              <span className="mx-1.5 text-[#D97706]">·</span>
              {t.stagePortion}{" "}
              <span className="font-mono-num font-bold text-[#B91C1C]">
                {Math.round(portionMultiplier * 100)}%
              </span>
            </p>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 border text-xs font-semibold shadow-sm ${
              isZeroSmoke
                ? "bg-emerald-50/95 border-emerald-500 text-emerald-800"
                : hasHighSmoke
                  ? "bg-red-50/95 border-red-500 text-red-800"
                  : "bg-amber-50/95 border-amber-500 text-amber-900"
            }`}
          >
            {isZeroSmoke ? (
              <>
                <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{t.stageSmokeZero}</span>
              </>
            ) : hasHighSmoke ? (
              <>
                <Flame className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>{t.stageSmokeHigh}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{t.stageSmokeLow}</span>
              </>
            )}
          </div>
        </div>

        {/* Foreground Red-Cloth Banquet Table Dropzone */}
        <div className="relative z-10 mx-3 sm:mx-6 mb-3">
          {/* Perspective Table Surface */}
          <div
            ref={tableSurfaceRef}
            className={`relative h-56 sm:h-64 rounded-t-2xl rounded-b-xl bg-gradient-to-b from-[#E03131] via-[#C92222] to-[#A61B1B] border-2 shadow-2xl transition-all duration-150 ${
              isDraggingFromTray
                ? isOverTable
                  ? "border-emerald-300 ring-4 ring-emerald-400/50"
                  : "border-amber-300 ring-2 ring-amber-300/40"
                : "border-[#F59E0B]"
            }`}
          >
            {/* Golden Inner Tablecloth Border */}
            <div className="absolute inset-2 rounded-xl border border-amber-300/55 pointer-events-none" />

            {/* Decorative Front Table Skirt with Auspicious Gold Medallion */}
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-[#B91C1C] to-[#8C1313] border-t-2 border-amber-300/70 rounded-b-xl flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 rounded-full border-2 border-amber-300/80 flex items-center justify-center text-amber-300 font-serif text-sm font-bold">
                壽
              </div>
            </div>

            {/* Empty Table Prompt */}
            {placedItems.length === 0 && !isDraggingFromTray && (
              <div className="absolute inset-0 bottom-8 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                <div className="rounded-xl bg-[#7F1D1D]/80 border border-amber-300/50 px-4 py-3 shadow-md">
                  <Hand className="w-5 h-5 text-amber-200 mx-auto mb-1" />
                  <p className="text-sm font-semibold text-amber-50">{t.stageEmptyTitle}</p>
                  <p className="text-xs text-amber-200/85 mt-0.5">{t.stageEmptySub}</p>
                </div>
              </div>
            )}

            {/* Live Drop Preview Target on Cloth */}
            {isOverTable && dropPreviewPos && (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                style={{
                  left: `${dropPreviewPos.xPercent}%`,
                  top: `${dropPreviewPos.yPercent}%`,
                }}
              >
                <div className="w-24 h-16 rounded-full border-2 border-dashed border-emerald-200 bg-emerald-400/20 flex items-center justify-center">
                  <span className="text-[11px] font-bold text-white drop-shadow">
                    {t.stageDropHere}
                  </span>
                </div>
              </div>
            )}

            {/* Placed Offering Items directly on the Red Cloth */}
            {placedItems.map((item) => {
              const rawOpt = getOfferingById(item.optionId);
              if (!rawOpt) return null;
              const opt = getLocalizedOffering(rawOpt, language);
              const isBeingMoved = draggingPlacedUid === item.uid;
              const isSelected = selectedInspectId === item.optionId;

              return (
                <div
                  key={item.uid}
                  style={{
                    left: `${item.xPercent}%`,
                    top: `${item.yPercent}%`,
                  }}
                  onPointerDown={(e) => {
                    if ((e.target as HTMLElement).closest("[data-remove-btn]")) return;
                    if (e.button !== 0 && e.pointerType === "mouse") return;
                    onStartMovePlacedItem(item.uid, e.clientX, e.clientY);
                  }}
                  onClick={() => onSelectPlacedItem(item.optionId)}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center cursor-grab active:cursor-grabbing touch-none transition-transform duration-150 ${
                    isBeingMoved ? "opacity-35 scale-95" : "hover:scale-105 hover:z-20"
                  }`}
                >
                  {/* Soft Table Contact Shadow */}
                  <div className="relative">
                    <OfferingSprite
                      optionId={opt.id}
                      className={`w-20 h-16 sm:w-24 sm:h-20 ${
                        isSelected ? "ring-2 ring-amber-300 rounded-xl" : ""
                      }`}
                    />
                    {/* Remove button on hover or inspect */}
                    <button
                      type="button"
                      data-remove-btn="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemovePlacedItem(item.uid);
                      }}
                      aria-label={`เอา ${opt.shortLabel} ออกจากโต๊ะ`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#450A0A] hover:bg-red-700 border border-amber-300 text-amber-100 flex items-center justify-center shadow-md cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Subtle Label Chip under placed dish */}
                  <span
                    className={`-mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold shadow-sm whitespace-nowrap ${
                      opt.isEcoChoice
                        ? "bg-emerald-950/90 text-emerald-200 border border-emerald-400/50"
                        : "bg-[#450A0A]/90 text-amber-100 border border-amber-400/40"
                    }`}
                  >
                    {opt.shortLabel}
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
