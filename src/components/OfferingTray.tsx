import React, { useState } from "react";
import {
  OFFERING_CATEGORIES,
  OfferingCategoryId,
  OfferingOption,
  ALL_OFFERINGS,
  BanquetMetrics,
  getOfferingById,
} from "../data/offerings";
import { Language, UI_TEXT, getLocalizedOffering } from "../i18n/translations";
import { OfferingSprite } from "./AltarSprites";
import { Leaf, Flame, Play, Users, Trash2, Sparkles, AlertTriangle } from "lucide-react";

export interface TrayDragPayload {
  kind: "tray";
  optionId: string;
  categoryId: OfferingCategoryId;
  name: string;
  shortLabel: string;
  isEcoChoice: boolean;
  clientX: number;
  clientY: number;
}

interface OfferingTrayProps {
  language: Language;
  onStartDragFromTray: (payload: TrayDragPayload) => void;
  onQuickPlaceOption: (option: OfferingOption) => void;
  draggingOptionId: string | null;
  shouldSuppressClick: () => boolean;
  selectedInspectId: string | null;
  onInspectOption: (optionId: string) => void;
  householdSize: number;
  onChangeHouseholdSize: (size: number) => void;
  portionMultiplier: number;
  onChangePortionMultiplier: (mult: number) => void;
  metrics: BanquetMetrics;
  onFinishBanquet: () => void;
  evaluating: boolean;
  emptyTableWarning?: boolean;
  timedOut?: boolean;
  onApplyPreset: (preset: "eco" | "traditional") => void;
  onClearTable: () => void;
}

type FilterTab = "all" | OfferingCategoryId;

export const OfferingTray: React.FC<OfferingTrayProps> = ({
  language,
  onStartDragFromTray,
  onQuickPlaceOption,
  draggingOptionId,
  shouldSuppressClick,
  selectedInspectId,
  onInspectOption,
  householdSize,
  onChangeHouseholdSize,
  portionMultiplier,
  onChangePortionMultiplier,
  metrics,
  onFinishBanquet,
  evaluating,
  emptyTableWarning,
  timedOut,
  onApplyPreset,
  onClearTable,
}) => {
  const [filter, setFilter] = useState<FilterTab>("all");
  const t = UI_TEXT[language];

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: "all", label: t.trayAll },
    { id: "protein", label: t.trayProtein },
    { id: "fruit", label: t.trayFruit },
    { id: "sweets", label: t.traySweets },
    { id: "incense", label: t.trayIncense },
    { id: "jossPaper", label: t.trayPaper },
  ];

  const rawVisibleOfferings =
    filter === "all"
      ? ALL_OFFERINGS
      : OFFERING_CATEGORIES.find((c) => c.id === filter)?.options ?? [];

  const visibleOfferings = rawVisibleOfferings.map((o) => getLocalizedOffering(o, language));

  const rawInspected =
    (selectedInspectId ? getOfferingById(selectedInspectId) : null) ?? rawVisibleOfferings[0];
  const inspectedOption = rawInspected ? getLocalizedOffering(rawInspected, language) : null;

  const portionPercent = Math.round(portionMultiplier * 100);

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#FFF6E8] border-2 border-[#D97706] p-4 text-[#451A03] shadow-2xl">
      {/* Header Pill + Quick Presets */}
      <div className="flex flex-col items-center gap-2">
        <div className="px-6 py-1.5 rounded-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] border-2 border-[#FCD34D] shadow-md">
          <h2 className="font-display text-base font-bold text-white tracking-wide">
            {t.trayTitle}
          </h2>
        </div>
        <p className="text-xs text-[#7C2D12]/85 text-center">{t.trayHint}</p>
      </div>

      {/* Category Filter Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-[#FDE8C8] border border-[#D97706]/30">
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? "bg-[#B91C1C] text-white shadow-sm"
                  : "text-[#7C2D12] hover:bg-[#FCD9A8]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3-Column Sticker Grid matching reference image */}
      <div className="grid grid-cols-3 gap-2 max-h-[270px] overflow-y-auto pr-1 py-0.5">
        {visibleOfferings.map((opt) => {
          const isBeingDragged = draggingOptionId === opt.id;
          const isInspected = inspectedOption?.id === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={timedOut}
              onMouseEnter={() => onInspectOption(opt.id)}
              onPointerDown={(e) => {
                if (timedOut) return;
                if (e.button !== 0 && e.pointerType === "mouse") return;
                onInspectOption(opt.id);
                onStartDragFromTray({
                  kind: "tray",
                  optionId: opt.id,
                  categoryId: opt.categoryId,
                  name: opt.name,
                  shortLabel: opt.shortLabel,
                  isEcoChoice: opt.isEcoChoice,
                  clientX: e.clientX,
                  clientY: e.clientY,
                });
              }}
              onClick={() => {
                if (timedOut) return;
                if (shouldSuppressClick()) return;
                onQuickPlaceOption(opt);
              }}
              className={`group flex flex-col items-center justify-between rounded-xl p-2 border transition-all duration-150 select-none touch-none ${
                timedOut ? "opacity-60 cursor-not-allowed" : "cursor-grab active:cursor-grabbing"
              } ${
                isBeingDragged
                  ? "opacity-40 scale-95 border-[#B91C1C] bg-[#FDE8C8]"
                  : isInspected
                    ? "bg-white border-[#D97706] shadow-md -translate-y-0.5"
                    : "bg-[#FFFBF2] border-[#E7C697] hover:bg-white hover:border-[#D97706]"
              }`}
            >
              <div className="w-full flex justify-center py-0.5 transition-transform duration-150 group-hover:scale-105">
                <OfferingSprite optionId={opt.id} className="w-16 h-14 sm:w-18 sm:h-14" />
              </div>

              <p className="text-[11px] font-bold text-[#451A03] text-center leading-tight line-clamp-1 w-full mt-1">
                {opt.shortLabel}
              </p>

              <div
                className={`mt-0.5 flex items-center gap-1 text-[10px] font-semibold ${
                  opt.isEcoChoice ? "text-emerald-700" : "text-orange-700"
                }`}
              >
                {opt.isEcoChoice ? (
                  <>
                    <Leaf className="w-2.5 h-2.5 shrink-0" />
                    <span>{t.trayEcoBadge}</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-2.5 h-2.5 shrink-0" />
                    <span>{t.trayTradBadge}</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Inspected Offering Meaning & Impact Bar */}
      {inspectedOption && (
        <div className="rounded-xl bg-white/90 border border-[#D97706]/35 p-2.5 text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#7C2D12] truncate">{inspectedOption.name}</span>
            <span className="font-mono-num text-[11px] font-semibold text-[#B91C1C] shrink-0">
              CO₂e{" "}
              {inspectedOption.carbonKg > 0
                ? `+${inspectedOption.carbonKg}`
                : inspectedOption.carbonKg}{" "}
              kg · PM2.5 {inspectedOption.pm25Grams} g
            </span>
          </div>
          <p className="text-[11px] text-[#5C2D1B] leading-snug">
            <span className="font-semibold text-[#B91C1C]">{t.trayMeaningLabel}</span>{" "}
            {inspectedOption.traditionalMeaning}
          </p>
        </div>
      )}

      {/* Household Size & Portion Slider */}
      <div className="rounded-xl bg-[#FDE8C8]/75 border border-[#D97706]/30 p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1 text-[11px] font-bold text-[#7C2D12]">
            <Users className="w-3.5 h-3.5 text-[#B91C1C]" />
            {t.trayHouseholdLabel}
          </span>
          <div className="flex items-center gap-1">
            {[2, 4, 8, 12].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => onChangeHouseholdSize(count)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono-num font-semibold cursor-pointer ${
                  householdSize === count
                    ? "bg-[#B91C1C] text-white"
                    : "bg-white/80 text-[#7C2D12] hover:bg-white"
                }`}
              >
                {count} {t.personUnit}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[11px] font-semibold text-[#7C2D12] mb-1">
            <label htmlFor="portion-range">{t.trayPortionLabel}</label>
            <span className="font-mono-num text-[#B91C1C]">
              {portionPercent}% ({metrics.totalFoodWeightKg.toFixed(1)} kg)
            </span>
          </div>
          <input
            id="portion-range"
            type="range"
            min={0.6}
            max={2.0}
            step={0.1}
            value={portionMultiplier}
            onChange={(e) => onChangePortionMultiplier(parseFloat(e.target.value))}
            className="w-full accent-[#B91C1C] cursor-pointer"
          />
        </div>
      </div>

      {/* Quick Preset & Clear Controls */}
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={timedOut}
            onClick={() => onApplyPreset("eco")}
            className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            {t.trayPresetEco}
          </button>
          <button
            type="button"
            disabled={timedOut}
            onClick={() => onApplyPreset("traditional")}
            className="px-2.5 py-1 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] disabled:opacity-50 text-white font-semibold cursor-pointer"
          >
            {t.trayPresetTrad}
          </button>
        </div>
        <button
          type="button"
          disabled={timedOut}
          onClick={onClearTable}
          className="px-2.5 py-1 rounded-lg border border-[#B91C1C]/40 text-[#991B1B] hover:bg-red-100 disabled:opacity-50 font-semibold flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          {t.trayClear}
        </button>
      </div>

      {emptyTableWarning && metrics.itemCount === 0 && (
        <div className="rounded-xl bg-amber-100 border border-amber-500 px-3 py-2 text-xs text-[#7C2D12] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[#B91C1C] shrink-0" />
            <span>{t.trayEmptyWarn}</span>
          </div>
          <button
            type="button"
            onClick={() => onApplyPreset("eco")}
            className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.trayPlaceEcoNow}
          </button>
        </div>
      )}

      {/* Big Cheerful Gold CTA Button matching reference image */}
      <button
        type="button"
        onClick={onFinishBanquet}
        disabled={evaluating}
        className="w-full py-3 px-5 rounded-full bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#F59E0B] disabled:opacity-50 disabled:cursor-not-allowed border-2 border-[#FFFBEB] shadow-lg text-[#451A03] font-display font-bold text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>{evaluating ? t.trayCtaLoading : t.trayCta}</span>
        <Play className="w-4 h-4 fill-current" />
      </button>
    </div>
  );
};
