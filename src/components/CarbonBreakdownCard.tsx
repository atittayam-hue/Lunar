import React from "react";
import {
  PlacedTableItem,
  BanquetMetrics,
  TRADITIONAL_BASELINE,
  getOfferingById,
  OFFERING_CATEGORIES,
} from "../data/offerings";
import {
  Language,
  UI_TEXT,
  getLocalizedCategory,
  getLocalizedOffering,
} from "../i18n/translations";
import { OfferingSprite } from "./AltarSprites";
import { Leaf, Flame } from "lucide-react";

interface CarbonBreakdownCardProps {
  language: Language;
  placedItems: PlacedTableItem[];
  householdSize: number;
  portionMultiplier: number;
  metrics: BanquetMetrics;
}

export const CarbonBreakdownCard: React.FC<CarbonBreakdownCardProps> = ({
  language,
  placedItems,
  householdSize,
  portionMultiplier,
  metrics,
}) => {
  const t = UI_TEXT[language];
  const householdFactor = householdSize / 4;
  const scale = householdFactor * portionMultiplier;

  const rows = placedItems
    .map((placed) => {
      const rawOpt = getOfferingById(placed.optionId);
      if (!rawOpt) return null;
      const opt = getLocalizedOffering(rawOpt, language);
      const rawCat = OFFERING_CATEGORIES.find((c) => c.id === opt.categoryId);
      const cat = rawCat ? getLocalizedCategory(rawCat, language) : null;

      const itemCarbon = opt.scalesWithPortion
        ? Number((opt.carbonKg * scale).toFixed(2))
        : opt.carbonKg;

      const itemWeight = opt.scalesWithPortion
        ? Number((opt.baseFoodWeightKg * scale).toFixed(2))
        : 0;

      const excessRatio = Math.max(0, portionMultiplier - 1.0);
      const itemWaste = opt.scalesWithPortion
        ? Number((itemWeight * (opt.wasteFactor * 0.35 + excessRatio * 0.72)).toFixed(2))
        : 0;

      const reason = opt.scalesWithPortion
        ? t.breakdownScaleReason
            .replace("{base}", String(opt.carbonKg))
            .replace("{n}", String(householdSize))
            .replace("{pct}", String(Math.round(portionMultiplier * 100)))
            .replace("{note}", opt.ecoNote)
        : t.breakdownFixedReason.replace("{note}", opt.ecoNote);

      return {
        uid: placed.uid,
        opt,
        catTitle: cat?.title ?? "",
        itemCarbon,
        itemPm25: opt.pm25Grams,
        itemWaste,
        reason,
      };
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const baselineCarbon = Number(
    (TRADITIONAL_BASELINE.carbonKg * (0.65 + 0.35 * householdFactor)).toFixed(2)
  );

  return (
    <div className="rounded-2xl bg-[#340A0A] border border-amber-500/35 p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-500/20">
        <div>
          <h3 className="font-display text-lg font-semibold text-amber-100">
            {t.breakdownTitle}
          </h3>
          <p className="text-xs text-amber-200/75 mt-0.5">
            {t.breakdownSub
              .replace("{n}", String(householdSize))
              .replace("{pct}", String(Math.round(portionMultiplier * 100)))}
          </p>
        </div>
        <div className="text-right font-mono-num">
          <p className="text-xs text-amber-200/75">{t.breakdownTotalLabel}</p>
          <p className="text-lg font-bold text-emerald-300">
            {metrics.totalCarbonKg.toFixed(2)} kg CO₂e
          </p>
        </div>
      </div>

      <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
        {rows.map((row) => (
          <div
            key={row.uid}
            className="rounded-xl bg-[#240606]/85 border border-amber-500/20 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-12 h-11 rounded-lg bg-[#3A0C0C] border border-amber-500/25 flex items-center justify-center shrink-0 p-1">
                <OfferingSprite optionId={row.opt.id} className="w-10 h-9" sticker={false} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px]">
                  {row.opt.isEcoChoice ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                      <Leaf className="w-3 h-3" />
                      {t.breakdownEcoTag}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-orange-300 font-medium">
                      <Flame className="w-3 h-3" />
                      {t.breakdownTradTag}
                    </span>
                  )}
                  <span className="text-amber-500/50">·</span>
                  <span className="text-amber-200/75">{row.catTitle}</span>
                </div>
                <p className="text-sm font-semibold text-amber-50 leading-snug">
                  {row.opt.name}
                </p>
                <p className="text-xs text-amber-100/75 mt-0.5 leading-relaxed">
                  {row.reason}
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-amber-500/15 font-mono-num text-xs">
              <span
                className={`font-bold ${
                  row.itemCarbon <= 0.6
                    ? "text-emerald-300"
                    : row.itemCarbon <= 2.2
                      ? "text-amber-200"
                      : "text-orange-300"
                }`}
              >
                {row.itemCarbon > 0
                  ? `+${row.itemCarbon.toFixed(2)}`
                  : row.itemCarbon.toFixed(2)}{" "}
                kg CO₂e
              </span>
              <span className="text-[11px] text-amber-200/75">
                PM2.5: {row.itemPm25.toFixed(1)} g · {t.breakdownWasteLabel}:{" "}
                {row.itemWaste.toFixed(2)} kg
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Total vs Traditional Summary Row */}
      <div className="pt-3 border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-amber-200/85">
          {t.breakdownComparePrefix
            .replace("{c}", String(baselineCarbon))
            .replace("{p}", String(TRADITIONAL_BASELINE.pm25Grams))}
        </div>
        <div className="font-mono-num font-semibold text-emerald-300">
          {t.breakdownSavedSummary
            .replace("{c}", metrics.carbonSavedKg.toFixed(2))
            .replace("{cp}", String(metrics.carbonSavedPercent))
            .replace("{pp}", String(metrics.pm25SavedPercent))
            .replace("{wp}", String(metrics.wasteSavedPercent))}
        </div>
      </div>
    </div>
  );
};
