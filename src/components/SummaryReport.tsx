import React, { useState, useEffect } from "react";
import {
  BanquetMetrics,
  PersonaId,
  PlacedTableItem,
  TRADITIONAL_BASELINE,
} from "../data/offerings";
import { Language, UI_TEXT } from "../i18n/translations";
import { BanquetRecordDoc } from "../firebase";
import { BanquetSnapshot } from "./BanquetSnapshot";
import { CarbonBreakdownCard } from "./CarbonBreakdownCard";
import { LeaderboardPanel } from "./LeaderboardPanel";
import {
  Award,
  Leaf,
  Heart,
  Trees,
  Car,
  RotateCcw,
  Sparkles,
  Save,
  CheckCircle2,
  AlertTriangle,
  Timer,
} from "lucide-react";

export interface CeremonyEvaluation {
  blessingTitle: string;
  badgeTitle: string;
  filialScore: number;
  ecoScore: number;
  harmonyScore: number;
  openingSpeech: string;
  filialAnalysis: string;
  ecoAnalysis: string;
  nextYearAdvice: string;
  luckyBlessing: string;
}

interface SummaryReportProps {
  language: Language;
  timedOutAutoSubmitted?: boolean;
  persona: PersonaId;
  evaluation: CeremonyEvaluation;
  metrics: BanquetMetrics;
  placedItems: PlacedTableItem[];
  householdSize: number;
  portionMultiplier: number;
  onPlayAgain: () => void;
  onBackToEdit: () => void;
  currentClientId: string;
  defaultPlayerName?: string;
  onSaveScore: (playerName: string) => Promise<void>;
  savingScore: boolean;
  savedScoreId: string | null;
  saveError: string | null;
  leaderboardRecords: BanquetRecordDoc[];
  leaderboardLoading: boolean;
  leaderboardError: string | null;
}

export const SummaryReport: React.FC<SummaryReportProps> = ({
  language,
  timedOutAutoSubmitted,
  persona,
  evaluation,
  metrics,
  placedItems,
  householdSize,
  portionMultiplier,
  onPlayAgain,
  onBackToEdit,
  currentClientId,
  defaultPlayerName,
  onSaveScore,
  savingScore,
  savedScoreId,
  saveError,
  leaderboardRecords,
  leaderboardLoading,
  leaderboardError,
}) => {
  const [nickname, setNickname] = useState<string>(defaultPlayerName || "");
  const t = UI_TEXT[language];

  useEffect(() => {
    if (defaultPlayerName && !nickname) {
      setNickname(defaultPlayerName.slice(0, 40));
    }
  }, [defaultPlayerName, nickname]);

  const isAgong = persona === "agong";
  const portraitSrc = isAgong
    ? "/src/assets/images/persona_agong_1796180027852.jpg"
    : "/src/assets/images/persona_caishen_1796180028428.jpg";
  const personaName = isAgong ? t.agongName : t.caishenName;
  const personaShort = isAgong ? t.agongSwitch : t.caishenSwitch;

  const householdFactor = householdSize / 4;
  const baselineCarbon = Number(
    (TRADITIONAL_BASELINE.carbonKg * (0.65 + 0.35 * householdFactor)).toFixed(2)
  );
  const baselineWaste = Number((TRADITIONAL_BASELINE.foodWasteKg * householdFactor).toFixed(2));

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (savingScore || savedScoreId) return;
    onSaveScore(nickname.trim() || defaultPlayerName?.trim() || t.defaultPlayerName);
  };

  const displayFilial = evaluation.filialScore;
  const displayEco = evaluation.ecoScore;
  const displayHarmony = evaluation.harmonyScore;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {timedOutAutoSubmitted && (
        <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 px-4 py-3 text-xs sm:text-sm text-amber-100 flex items-center gap-2.5">
          <Timer className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{t.timerAutoNotice}</span>
        </div>
      )}

      {/* 1. Persona Celebration & 3 Scores */}
      <div className="rounded-2xl bg-gradient-to-br from-[#4A0D0D] via-[#340909] to-[#230606] border border-amber-400/45 p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-lg shrink-0">
            <img
              src={portraitSrc}
              alt={personaName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                {t.summaryReviewedBy} {personaName}
              </span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-amber-50">
              {evaluation.blessingTitle}
            </h1>
            <p className="mt-1 text-sm font-medium text-emerald-300">
              {t.summaryBadgePrefix} {evaluation.badgeTitle}
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-amber-100/90">
              “{evaluation.openingSpeech}”
            </p>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-amber-500/20 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#240606]/80 border border-amber-500/25 p-4">
            <div className="flex items-center justify-between text-xs text-amber-200/80">
              <span>{t.summaryFilialCard}</span>
              <Heart className="w-4 h-4 text-red-400" />
            </div>
            <p className="mt-1 font-mono-num text-2xl font-bold text-amber-100">
              {displayFilial}
              <span className="text-sm font-normal text-amber-200/60"> / 100</span>
            </p>
          </div>

          <div className="rounded-xl bg-[#240606]/80 border border-emerald-500/30 p-4">
            <div className="flex items-center justify-between text-xs text-emerald-200/85">
              <span>{t.summaryEcoCard}</span>
              <Leaf className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-200">
              {displayEco}
              <span className="text-sm font-normal text-emerald-200/60"> / 100</span>
            </p>
          </div>

          <div className="rounded-xl bg-[#240606]/80 border border-amber-400/40 p-4">
            <div className="flex items-center justify-between text-xs text-amber-200">
              <span>{t.summaryHarmonyCard}</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="mt-1 font-mono-num text-2xl font-bold text-amber-300">
              {displayHarmony}
              <span className="text-sm font-normal text-amber-200/60"> / 100</span>
            </p>
          </div>
        </div>
      </div>

      {/* 2. Visual Table Snapshot + Itemized Carbon Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <BanquetSnapshot
            language={language}
            placedItems={placedItems}
            householdSize={householdSize}
            portionMultiplier={portionMultiplier}
          />
        </div>
        <div className="lg:col-span-7">
          <CarbonBreakdownCard
            language={language}
            placedItems={placedItems}
            householdSize={householdSize}
            portionMultiplier={portionMultiplier}
            metrics={metrics}
          />
        </div>
      </div>

      {/* 3. Comparison vs Traditional + Detailed AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#340A0A] border border-amber-500/30 p-5 space-y-4">
          <h2 className="font-display text-lg font-semibold text-amber-100">
            {t.summaryCompareHeading}
          </h2>

          <div className="space-y-4 text-sm">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-amber-100">{t.summaryCarbonBar}</span>
                <span className="font-mono-num text-emerald-300 font-semibold">
                  {t.summarySavedFmt
                    .replace("{pct}", String(metrics.carbonSavedPercent))
                    .replace("{val}", `${metrics.carbonSavedKg} kg`)}
                </span>
              </div>
              <div className="space-y-1.5 text-xs font-mono-num">
                <div className="flex items-center gap-2">
                  <span className="w-20 text-amber-200/75">{t.summaryTradLabel}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#1C0404] overflow-hidden">
                    <div className="h-full bg-orange-500/80 w-full" />
                  </div>
                  <span className="w-16 text-right text-orange-200">{baselineCarbon} kg</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-emerald-200">{t.summaryYourLabel}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#1C0404] overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all"
                      style={{
                        width: `${Math.max(4, Math.min(100, (Math.max(0, metrics.totalCarbonKg) / baselineCarbon) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="w-16 text-right text-emerald-200">
                    {metrics.totalCarbonKg.toFixed(2)} kg
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-amber-100">{t.summaryPmBar}</span>
                <span className="font-mono-num text-emerald-300 font-semibold">
                  {t.summarySavedFmt
                    .replace("{pct}", String(metrics.pm25SavedPercent))
                    .replace("{val}", `${metrics.pm25SavedGrams} g`)}
                </span>
              </div>
              <div className="space-y-1.5 text-xs font-mono-num">
                <div className="flex items-center gap-2">
                  <span className="w-20 text-amber-200/75">{t.summaryTradLabel}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#1C0404] overflow-hidden">
                    <div className="h-full bg-red-500/80 w-full" />
                  </div>
                  <span className="w-16 text-right text-red-200">
                    {TRADITIONAL_BASELINE.pm25Grams} g
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-emerald-200">{t.summaryYourLabel}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#1C0404] overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all"
                      style={{
                        width: `${Math.max(2, Math.min(100, (metrics.totalPm25Grams / TRADITIONAL_BASELINE.pm25Grams) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="w-16 text-right text-emerald-200">
                    {metrics.totalPm25Grams.toFixed(1)} g
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-amber-100">{t.summaryWasteBar}</span>
                <span className="font-mono-num text-emerald-300 font-semibold">
                  {t.summarySavedFmt
                    .replace("{pct}", String(metrics.wasteSavedPercent))
                    .replace("{val}", `${metrics.wasteSavedKg} kg`)}
                </span>
              </div>
              <div className="space-y-1.5 text-xs font-mono-num">
                <div className="flex items-center gap-2">
                  <span className="w-20 text-amber-200/75">{t.summaryTradLabel}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#1C0404] overflow-hidden">
                    <div className="h-full bg-amber-500/80 w-full" />
                  </div>
                  <span className="w-16 text-right text-amber-200">{baselineWaste} kg</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-emerald-200">{t.summaryYourLabel}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#1C0404] overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all"
                      style={{
                        width: `${Math.max(4, Math.min(100, (metrics.estimatedWasteKg / baselineWaste) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="w-16 text-right text-emerald-200">
                    {metrics.estimatedWasteKg.toFixed(2)} kg
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-amber-500/20 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#250707] p-3 flex items-center gap-3">
              <Trees className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <p className="font-mono-num text-base font-bold text-emerald-200">
                  {metrics.treesEquivalent} {t.summaryTrees}
                </p>
                <p className="text-[11px] text-amber-200/75">{t.summaryTreesSub}</p>
              </div>
            </div>
            <div className="rounded-xl bg-[#250707] p-3 flex items-center gap-3">
              <Car className="w-6 h-6 text-amber-400 shrink-0" />
              <div>
                <p className="font-mono-num text-base font-bold text-amber-100">
                  {metrics.drivingKmAvoided} km
                </p>
                <p className="text-[11px] text-amber-200/75">{t.summaryDriveSub}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#340A0A] border border-amber-500/30 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-amber-100">
              {t.summaryAnalysisHeading.replace("{who}", personaShort)}
            </h2>

            <div>
              <h3 className="text-xs font-semibold text-amber-300">{t.summaryFilialHeading}</h3>
              <p className="mt-1 text-sm text-amber-100/85 leading-relaxed">
                {evaluation.filialAnalysis}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-emerald-300">{t.summaryEcoHeading}</h3>
              <p className="mt-1 text-sm text-amber-100/85 leading-relaxed">
                {evaluation.ecoAnalysis}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-amber-200">{t.summaryAdviceHeading}</h3>
              <p className="mt-1 text-sm text-amber-100/85 leading-relaxed">
                {evaluation.nextYearAdvice}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-gradient-to-r from-red-900/70 to-amber-900/50 border border-amber-400/40 p-4">
            <p className="text-xs font-semibold text-amber-300">{t.summaryBlessingHeading}</p>
            <p className="mt-1 font-display text-base font-medium text-amber-50 leading-relaxed">
              “{evaluation.luckyBlessing}”
            </p>
          </div>
        </div>
      </div>

      {/* 4. Save Score to Persistent Leaderboard */}
      <div className="rounded-2xl bg-[#FFF6E8] border-2 border-[#D97706] p-5 text-[#451A03] shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#991B1B]">{t.saveCardTitle}</h2>
            <p className="text-xs text-[#7C2D12]/85 mt-0.5">{t.saveCardSub}</p>
          </div>

          {savedScoreId ? (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 border border-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{t.saveDone}</span>
            </div>
          ) : (
            <form onSubmit={handleSaveSubmit} className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                maxLength={40}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t.savePlaceholder}
                className="w-52 rounded-xl bg-white border border-[#D97706]/50 px-3 py-2 text-sm text-[#451A03] placeholder:text-[#7C2D12]/45 focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
              />
              <button
                type="submit"
                disabled={savingScore}
                className="px-5 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-55 text-sm font-semibold text-white shadow-md transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingScore ? t.savingBtn : t.saveBtn}</span>
              </button>
            </form>
          )}
        </div>

        {saveError && (
          <div className="mt-3 rounded-lg bg-red-100 border border-red-400 px-3 py-2 text-xs text-red-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}
      </div>

      {/* 5. Community Leaderboard Table */}
      <LeaderboardPanel
        language={language}
        records={leaderboardRecords}
        loading={leaderboardLoading}
        error={leaderboardError}
        currentClientId={currentClientId}
      />

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3 pb-4">
        <button
          type="button"
          onClick={onBackToEdit}
          className="px-5 py-2.5 rounded-xl border border-amber-500/40 bg-[#340A0A] hover:bg-[#450E0E] text-sm font-medium text-amber-100 transition-colors cursor-pointer"
        >
          {t.backToEditBtn}
        </button>
        <button
          type="button"
          onClick={onPlayAgain}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-sm font-semibold text-[#1F0404] shadow-lg transition-all flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {t.playAgainBtn}
        </button>
      </div>
    </div>
  );
};
