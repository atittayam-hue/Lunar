import React from "react";
import { BanquetMetrics, TRADITIONAL_BASELINE } from "../data/offerings";
import { Language, UI_TEXT } from "../i18n/translations";
import { CloudOff, Trash2, Wind, Scale } from "lucide-react";

interface ImpactHUDProps {
  metrics: BanquetMetrics;
  language: Language;
}

export const ImpactHUD: React.FC<ImpactHUDProps> = ({ metrics, language }) => {
  const t = UI_TEXT[language];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* 1. Carbon Footprint */}
      <div className="rounded-xl bg-[#340A0A] border border-amber-500/25 p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs text-amber-200/80">
          <span>{t.hudCarbon}</span>
          <CloudOff className="w-4 h-4 text-amber-400 shrink-0" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="font-mono-num text-xl font-semibold text-amber-50">
            {metrics.totalCarbonKg.toFixed(2)}
          </span>
          <span className="text-xs text-amber-200/75">kg CO₂e</span>
        </div>
        <p
          className={`mt-1 text-xs font-medium ${
            metrics.carbonSavedPercent >= 50
              ? "text-emerald-300"
              : metrics.carbonSavedPercent >= 20
                ? "text-amber-300"
                : "text-orange-300"
          }`}
        >
          {t.hudCarbonSaved.replace("{pct}", String(metrics.carbonSavedPercent))}
        </p>
      </div>

      {/* 2. Food Waste */}
      <div className="rounded-xl bg-[#340A0A] border border-amber-500/25 p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs text-amber-200/80">
          <span>{t.hudWaste}</span>
          <Trash2 className="w-4 h-4 text-amber-400 shrink-0" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="font-mono-num text-xl font-semibold text-amber-50">
            {metrics.estimatedWasteKg.toFixed(2)}
          </span>
          <span className="text-xs text-amber-200/75">kg</span>
        </div>
        <p
          className={`mt-1 text-xs font-medium ${
            metrics.wasteSavedPercent >= 50
              ? "text-emerald-300"
              : metrics.wasteSavedPercent >= 20
                ? "text-amber-300"
                : "text-orange-300"
          }`}
        >
          {t.hudWasteSaved
            .replace("{pct}", String(metrics.wasteSavedPercent))
            .replace("{kg}", metrics.wasteSavedKg.toFixed(1))}
        </p>
      </div>

      {/* 3. PM 2.5 Dust */}
      <div className="rounded-xl bg-[#340A0A] border border-amber-500/25 p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs text-amber-200/80">
          <span>{t.hudPm25}</span>
          <Wind className="w-4 h-4 text-amber-400 shrink-0" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="font-mono-num text-xl font-semibold text-amber-50">
            {metrics.totalPm25Grams.toFixed(1)}
          </span>
          <span className="text-xs text-amber-200/75">{t.hudPm25Unit}</span>
        </div>
        <p
          className={`mt-1 text-xs font-medium ${
            metrics.totalPm25Grams === 0
              ? "text-emerald-300"
              : metrics.pm25SavedPercent >= 50
                ? "text-amber-300"
                : "text-orange-300"
          }`}
        >
          {metrics.totalPm25Grams === 0
            ? t.hudPm25Zero
            : t.hudPm25Saved
                .replace("{pct}", String(metrics.pm25SavedPercent))
                .replace("{base}", String(TRADITIONAL_BASELINE.pm25Grams))}
        </p>
      </div>

      {/* 4. Filial vs Eco Balance */}
      <div className="rounded-xl bg-[#340A0A] border border-amber-500/25 p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs text-amber-200/80">
          <span>{t.hudBalance}</span>
          <Scale className="w-4 h-4 text-amber-400 shrink-0" />
        </div>
        <div className="mt-2 space-y-1.5">
          <div>
            <div className="flex justify-between text-[11px] text-amber-100/90">
              <span>{t.hudFilial}</span>
              <span className="font-mono-num">{metrics.filialBalance}/100</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#1C0404] overflow-hidden mt-0.5">
              <div
                className="h-full bg-amber-400 transition-all duration-200"
                style={{ width: `${metrics.filialBalance}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-emerald-200/90">
              <span>{t.hudEco}</span>
              <span className="font-mono-num">{metrics.ecoBalance}/100</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#1C0404] overflow-hidden mt-0.5">
              <div
                className="h-full bg-emerald-400 transition-all duration-200"
                style={{ width: `${metrics.ecoBalance}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
