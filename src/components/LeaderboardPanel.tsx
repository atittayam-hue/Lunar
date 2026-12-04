import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import {
  BanquetRecordDoc,
  HOST_ADMIN_EMAIL,
  clearAllBanquetRecords,
  isHostAdminUser,
  signInHostAdmin,
  signOutHostAdmin,
  subscribeHostAuth,
} from "../firebase";
import { Language, UI_TEXT } from "../i18n/translations";
import {
  Trophy,
  Users,
  Leaf,
  AlertTriangle,
  Loader2,
  Trash2,
  CheckCircle2,
  LogOut,
  ShieldCheck,
} from "lucide-react";

interface LeaderboardPanelProps {
  language: Language;
  records: BanquetRecordDoc[];
  loading: boolean;
  error: string | null;
  currentClientId: string;
}

function formatShortDate(ms: number, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "th-TH", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  language,
  records,
  loading,
  error,
  currentClientId,
}) => {
  const t = UI_TEXT[language];
  const totalPlayers = records.length;
  const avgHarmony =
    totalPlayers > 0
      ? Math.round(records.reduce((acc, r) => acc + r.harmonyScore, 0) / totalPlayers)
      : 0;
  const avgCarbonSaved =
    totalPlayers > 0
      ? Math.round(records.reduce((acc, r) => acc + r.carbonSavedPercent, 0) / totalPlayers)
      : 0;

  const [hostUser, setHostUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [clearing, setClearing] = useState<boolean>(false);
  const [clearFeedback, setClearFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    return subscribeHostAuth((user) => {
      setHostUser(user);
    });
  }, []);

  const isHostAdmin = isHostAdminUser(hostUser);

  const handleRequestClear = async () => {
    setClearFeedback(null);
    if (isHostAdmin) {
      setConfirmOpen(true);
      return;
    }

    setAuthBusy(true);
    try {
      const signedInUser = await signInHostAdmin();
      if (isHostAdminUser(signedInUser)) {
        setConfirmOpen(true);
      } else {
        await signOutHostAdmin();
        setClearFeedback({
          type: "error",
          message: t.lbClearNotAdmin.replace("{email}", signedInUser.email || "-"),
        });
      }
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        // User dismissed sign-in popup intentionally
      } else if (code === "auth/popup-blocked") {
        setClearFeedback({ type: "error", message: t.lbClearPopupBlocked });
      } else {
        setClearFeedback({ type: "error", message: t.lbClearFailed });
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleConfirmClear = async () => {
    if (clearing) return;
    setClearing(true);
    setClearFeedback(null);
    try {
      await clearAllBanquetRecords();
      setConfirmOpen(false);
      setClearFeedback({ type: "success", message: t.lbClearSuccess });
    } catch {
      setClearFeedback({ type: "error", message: t.lbClearFailed });
    } finally {
      setClearing(false);
    }
  };

  const handleHostLogout = async () => {
    setConfirmOpen(false);
    setClearFeedback(null);
    await signOutHostAdmin();
  };

  return (
    <div className="rounded-2xl bg-[#340A0A] border border-amber-500/35 p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-500/20">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <h2 className="font-display text-lg font-semibold text-amber-100">{t.lbTitle}</h2>
            <p className="text-xs text-amber-200/75">{t.lbSub}</p>
          </div>
        </div>

        {/* Summary Aggregate Stats */}
        <div className="flex items-center gap-4 text-xs font-mono-num">
          <div className="flex items-center gap-1.5 text-amber-100">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {totalPlayers} {t.lbCountUnit}
            </span>
          </div>
          <span className="text-amber-500/40">·</span>
          <div className="flex items-center gap-1.5 text-emerald-300">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.lbAvgCarbon.replace("{pct}", String(avgCarbonSaved))}</span>
          </div>
          <span className="text-amber-500/40 hidden sm:inline">·</span>
          <span className="hidden sm:inline text-amber-200">
            {t.lbAvgScore.replace("{score}", String(avgHarmony))}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-sm text-amber-200/80">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          <span>{t.lbLoading}</span>
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-950/75 border border-red-400/40 p-4 text-sm text-red-100 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-300 shrink-0" />
          <span>{error}</span>
        </div>
      ) : records.length === 0 ? (
        <div className="py-8 text-center text-sm text-amber-200/75">{t.lbEmpty}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-amber-500/25 text-amber-300/85 text-xs">
                <th className="py-2.5 pr-3 font-semibold">{t.lbColRank}</th>
                <th className="py-2.5 pr-4 font-semibold">{t.lbColPlayer}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{t.lbColHarmony}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{t.lbColSplit}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{t.lbColCarbon}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{t.lbColPm25}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{t.lbColWaste}</th>
                <th className="py-2.5 pl-3 font-semibold text-right">{t.lbColTime}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-500/15">
              {records.map((rec, idx) => {
                const isOwn = currentClientId && rec.ownerUid === currentClientId;
                return (
                  <tr
                    key={rec.id}
                    className={`transition-colors ${
                      isOwn ? "bg-amber-500/10" : "hover:bg-[#290707]/60"
                    }`}
                  >
                    <td className="py-3 pr-3 font-mono-num font-bold text-amber-300 whitespace-nowrap">
                      #{idx + 1}
                    </td>
                    <td className="py-3 pr-4 min-w-[180px]">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-amber-50 truncate max-w-[160px]">
                          {rec.playerName}
                        </span>
                        {isOwn && (
                          <span className="text-[11px] text-amber-300 font-medium">{t.lbYou}</span>
                        )}
                      </div>
                      <p className="text-[11px] text-amber-200/75 truncate max-w-[240px]">
                        {rec.badgeTitle} · {t.lbJudgePrefix}{" "}
                        {rec.persona === "agong" ? t.agongSwitch : t.caishenSwitch} ({rec.itemCount}{" "}
                        {t.lbDishesUnit})
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold text-amber-200 whitespace-nowrap">
                      {rec.harmonyScore}/100
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-xs text-amber-100/85 whitespace-nowrap">
                      {rec.filialScore} / {rec.ecoScore}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num whitespace-nowrap">
                      <span className="text-amber-50 font-medium">
                        {rec.totalCarbonKg.toFixed(2)} kg
                      </span>
                      <span className="block text-[11px] text-emerald-300">
                        {t.lbSavedTag.replace("{pct}", String(rec.carbonSavedPercent))}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-emerald-300 whitespace-nowrap">
                      -{rec.pm25SavedPercent}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-emerald-300 whitespace-nowrap">
                      -{rec.wasteSavedPercent}%
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <span className="text-[11px] text-amber-200/65">
                        {formatShortDate(rec.createdAtMs, language)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Host-only Reset Leaderboard Controls */}
      {(records.length > 0 || isHostAdmin || clearFeedback) && (
        <div className="pt-3 border-t border-amber-500/20 space-y-2.5">
          {clearFeedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
                clearFeedback.type === "success"
                  ? "bg-emerald-950/70 border-emerald-400/40 text-emerald-100"
                  : "bg-red-950/75 border-red-400/40 text-red-100"
              }`}
            >
              {clearFeedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-300 shrink-0" />
              )}
              <span>{clearFeedback.message}</span>
            </div>
          )}

          {confirmOpen && isHostAdmin ? (
            <div className="rounded-xl bg-[#240606] border border-red-400/45 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-amber-100">
                {t.lbClearConfirmText.replace("{n}", String(records.length))}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={clearing}
                  onClick={() => setConfirmOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-[#340A0A] hover:bg-[#4A1212] text-xs text-amber-100 cursor-pointer disabled:opacity-50"
                >
                  {t.lbClearCancelBtn}
                </button>
                <button
                  type="button"
                  disabled={clearing}
                  onClick={handleConfirmClear}
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-55"
                >
                  {clearing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>{clearing ? t.lbClearingBtn : t.lbClearConfirmBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {isHostAdmin ? (
                <div className="flex items-center gap-2 text-[11px] text-emerald-300/90">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{HOST_ADMIN_EMAIL}</span>
                  <button
                    type="button"
                    onClick={handleHostLogout}
                    className="inline-flex items-center gap-1 text-amber-200/75 hover:text-amber-100 underline underline-offset-2 ml-1 cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>{t.lbHostLogoutBtn}</span>
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-amber-200/50">{t.lbClearNeedHostAuth}</span>
              )}

              {records.length > 0 && (
                <button
                  type="button"
                  disabled={authBusy || clearing}
                  onClick={handleRequestClear}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-400/35 bg-[#290707] hover:bg-red-950/75 text-xs font-medium text-red-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {authBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isHostAdmin ? t.lbClearAllBtn : t.lbClearHostBtn}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
